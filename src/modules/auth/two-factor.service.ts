import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createHmac,
  randomBytes,
  randomInt,
  scrypt,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import QRCode from 'qrcode';
import { AppConfig } from '../../config/configuration';
import { deriveTotpKey, openTotpSecret, sealTotpSecret } from '../../core/crypto/totp-envelope';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const RECOVERY_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const TOTP_PERIOD_SECONDS = 30;
const TOTP_DIGITS = 6;
const RECOVERY_CODE_COUNT = 10;
const scryptAsync = promisify(scrypt);

export interface TotpVerification {
  step: number;
}

export interface RecoveryCodeResult {
  index: number;
  remaining: string[];
}

function encodeBase32(value: Buffer): string {
  let bits = 0;
  let accumulator = 0;
  let output = '';
  for (const byte of value) {
    accumulator = (accumulator << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(accumulator >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(accumulator << (5 - bits)) & 31];
  return output;
}

function decodeBase32(value: string): Buffer {
  const normalized = value.toUpperCase().replace(/[\s=-]/g, '');
  let bits = 0;
  let accumulator = 0;
  const bytes: number[] = [];
  for (const char of normalized) {
    const index = BASE32_ALPHABET.indexOf(char);
    if (index < 0) throw new Error('Invalid base32 secret');
    accumulator = (accumulator << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((accumulator >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function hotp(secret: string, counter: number): string {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac('sha1', decodeBase32(secret)).update(message).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary =
    ((digest[offset] & 0x7f) << 24)
    | ((digest[offset + 1] & 0xff) << 16)
    | ((digest[offset + 2] & 0xff) << 8)
    | (digest[offset + 3] & 0xff);
  return String(binary % 10 ** TOTP_DIGITS).padStart(TOTP_DIGITS, '0');
}

function safeCodeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function normalizeRecoveryCode(code: string): string {
  return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

@Injectable()
export class TwoFactorService {
  private readonly logger = new Logger(TwoFactorService.name);
  private readonly encryptionKey: Buffer;
  private readonly issuer: string;

  constructor(private readonly config: ConfigService) {
    const auth = config.get<AppConfig['auth']>('auth');
    const dedicatedKey = (auth?.twoFactorEncryptionKey || '').trim();
    const fallback = auth?.jwtSecret || 'cvem-dev-secret-change-me';
    if (!dedicatedKey) {
      this.logger.warn(
        'TWO_FACTOR_ENCRYPTION_KEY is not set; deriving the MFA key from JWT_SECRET. Set a dedicated stable key in production.',
      );
    }
    this.encryptionKey = deriveTotpKey(dedicatedKey || fallback);
    this.issuer = auth?.twoFactorIssuer || 'CVEM';
  }

  generateSecret(): string {
    return encodeBase32(randomBytes(20));
  }

  otpauthUri(username: string, secret: string): string {
    const issuer = encodeURIComponent(this.issuer);
    const account = encodeURIComponent(username);
    const params = new URLSearchParams({
      secret,
      issuer: this.issuer,
      algorithm: 'SHA1',
      digits: String(TOTP_DIGITS),
      period: String(TOTP_PERIOD_SECONDS),
    });
    return `otpauth://totp/${issuer}:${account}?${params.toString()}`;
  }

  async qrCodeDataUrl(uri: string): Promise<string> {
    return QRCode.toDataURL(uri, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 240,
      color: { dark: '#142337', light: '#ffffff' },
    });
  }

  encryptSecret(secret: string): string {
    return sealTotpSecret(this.encryptionKey, secret);
  }

  decryptSecret(envelope: string): string {
    const secret = openTotpSecret(this.encryptionKey, envelope);
    if (secret === null) {
      throw new InternalServerErrorException(
        'Stored two-factor secret cannot be decrypted; check TWO_FACTOR_ENCRYPTION_KEY',
      );
    }
    return secret;
  }

  verifyTotp(secret: string, code: string, now = Date.now()): TotpVerification | null {
    const normalized = String(code || '').replace(/\s/g, '');
    if (!new RegExp(`^\\d{${TOTP_DIGITS}}$`).test(normalized)) return null;
    const currentStep = Math.floor(now / (TOTP_PERIOD_SECONDS * 1000));
    for (let offset = -1; offset <= 1; offset += 1) {
      const step = currentStep + offset;
      if (step >= 0 && safeCodeEqual(hotp(secret, step), normalized)) return { step };
    }
    return null;
  }

  async generateRecoveryCodes(): Promise<{ codes: string[]; hashes: string[] }> {
    const codes = Array.from({ length: RECOVERY_CODE_COUNT }, () => {
      const raw = Array.from(
        { length: 10 },
        () => RECOVERY_ALPHABET[randomInt(0, RECOVERY_ALPHABET.length)],
      ).join('');
      return `CVEM-${raw.slice(0, 5)}-${raw.slice(5)}`;
    });
    const hashes = await Promise.all(codes.map((code) => this.hashRecoveryCode(code)));
    return { codes, hashes };
  }

  async consumeRecoveryCode(hashes: string[], code: string): Promise<RecoveryCodeResult | null> {
    const normalized = normalizeRecoveryCode(code);
    if (normalized.length !== 14) return null;
    for (let index = 0; index < hashes.length; index += 1) {
      if (await this.checkRecoveryCode(normalized, hashes[index])) {
        return { index, remaining: hashes.filter((_, candidate) => candidate !== index) };
      }
    }
    return null;
  }

  private async hashRecoveryCode(code: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const derived = await scryptAsync(normalizeRecoveryCode(code), salt, 32) as Buffer;
    return `scrypt$${salt}$${derived.toString('hex')}`;
  }

  private async checkRecoveryCode(code: string, stored: string): Promise<boolean> {
    const [algorithm, salt, hash] = String(stored || '').split('$');
    if (algorithm !== 'scrypt' || !salt || !hash) return false;
    try {
      const derived = await scryptAsync(code, salt, 32) as Buffer;
      const expected = Buffer.from(hash, 'hex');
      return derived.length === expected.length && timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }
}

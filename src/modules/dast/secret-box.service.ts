import { BadRequestException, Injectable } from '@nestjs/common';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DastSecretBox {
  private readonly key: Buffer | null;
  constructor(config: ConfigService) {
    const raw = config.get<string>('dast.secretKey') || '';
    this.key = /^[0-9a-f]{64}$/i.test(raw) ? Buffer.from(raw, 'hex') : null;
  }
  isConfigured(): boolean { return this.key !== null; }
  encrypt(value: string): string {
    if (!this.key) throw new BadRequestException('DAST_SECRET_KEY must be configured before creating authenticated profiles');
    const iv = randomBytes(12); const cipher = createCipheriv('aes-256-gcm', this.key, iv);
    const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
    return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString('base64url')).join('.');
  }
  decrypt(value: string): string {
    try {
      if (!this.key) throw new Error('missing key');
      const [iv, tag, ciphertext] = value.split('.').map((part) => Buffer.from(part, 'base64url'));
      const decipher = createDecipheriv('aes-256-gcm', this.key, iv); decipher.setAuthTag(tag);
      return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    } catch { throw new BadRequestException('Authenticated profile secret cannot be decrypted'); }
  }
}

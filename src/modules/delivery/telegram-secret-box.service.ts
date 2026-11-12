import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { openSecret, parseEncryptionKey, sealSecret } from '../../core/crypto/aes-gcm';

@Injectable()
export class TelegramSecretBox {
  private readonly key: Buffer | null;

  constructor(config: ConfigService) {
    this.key = parseEncryptionKey(config.get<string>('encryption.secretKey') || '');
  }

  encrypt(value: string): string {
    if (!this.key) {
      throw new BadRequestException(
        'ENCRYPTION_SECRET_KEY must be configured before adding a Telegram bot',
      );
    }
    return sealSecret(this.key, value);
  }

  decrypt(value: string): string {
    try {
      if (!this.key) throw new Error('missing key');
      return openSecret(this.key, value);
    } catch {
      throw new BadRequestException(
        'Telegram bot token cannot be decrypted; check ENCRYPTION_SECRET_KEY',
      );
    }
  }
}

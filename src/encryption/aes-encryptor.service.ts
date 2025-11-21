import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

@Injectable()
export class AesEncryptor {
  private keyLength: number;
  private ivLength: number;
  private aesAlgorithm: string;

  constructor(@Inject(ConfigService) private readonly config: ConfigService) {
    this.keyLength = this.config.get<number>('KEY_LENGTH')!;
    this.ivLength = this.config.get<number>('IV_LENGTH')!;
    this.aesAlgorithm = this.config.get<string>('AES_ALGORITHM')!;
  }

  public generateKey(): Buffer {
    return randomBytes(this.keyLength);
  }

  public generateIv(): Buffer {
    return randomBytes(this.ivLength);
  }

  public encrypt(payload: string, key: Buffer, iv: Buffer): string {
    const cipher = createCipheriv(this.aesAlgorithm, key, iv);
    return cipher.update(payload, 'utf-8', 'hex').concat(cipher.final('hex'));
  }

  public decrypt(ciphertext: string, key: Buffer, iv: Buffer): string {
    const decipher = createDecipheriv(this.aesAlgorithm, key, iv);
    return decipher
      .update(ciphertext, 'hex', 'utf-8')
      .concat(decipher.final('utf-8'));
  }
}

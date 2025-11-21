import type { AesEncryptorService } from '@/domain/port/output/encryption-service.interface';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

@Injectable()
export class AesEncryptor implements AesEncryptorService {
  private keyLength: number;
  private ivLength: number;
  private aesAlgorithm: string;

  constructor(private readonly config: ConfigService) {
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

  public encrypt(plainText: string, key: Buffer, iv: Buffer): string {
    const cipher = createCipheriv(this.aesAlgorithm, key, iv);
    return cipher
      .update(plainText, 'utf-8', 'base64')
      .concat(cipher.final('base64'));
  }

  public decrypt(ciphertext: string, key: Buffer, iv: Buffer): string {
    const decipher = createDecipheriv(this.aesAlgorithm, key, iv);
    return decipher
      .update(ciphertext, 'base64', 'utf-8')
      .concat(decipher.final('utf-8'));
  }
}

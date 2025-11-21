import { RsaKeyManagerService } from '@/domain/port/output/encryption-service.interface';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { privateDecrypt, publicEncrypt } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

@Injectable()
export class RsaKeyManager implements RsaKeyManagerService {
  private publicKey: string;
  private privateKey: string;

  private readonly publicKeyFileName: string;
  private readonly privateKeyFileName: string;
  private readonly keysDirectoryName: string;

  constructor(private readonly config: ConfigService) {
    this.publicKeyFileName = this.config.get<string>('PUBLIC_KEY_FILE')!;
    this.privateKeyFileName = this.config.get<string>('PRIVATE_KEY_FILE')!;
    this.keysDirectoryName = this.config.get<string>('KEYS_PATH')!;

    this.publicKey = this.loadPublicKey();
    this.privateKey = this.loadPrivateKey();
  }

  private loadPublicKey(): string {
    return readFileSync(
      join(process.cwd(), this.keysDirectoryName, this.publicKeyFileName),
      'utf-8',
    );
  }

  private loadPrivateKey(): string {
    return readFileSync(
      join(process.cwd(), this.keysDirectoryName, this.privateKeyFileName),
      'utf-8',
    );
  }

  public encryptKey(data: Buffer): Buffer {
    return publicEncrypt(this.publicKey, data);
  }

  public decryptKey(encryptedData: Buffer): Buffer {
    return privateDecrypt(this.privateKey, encryptedData);
  }
}

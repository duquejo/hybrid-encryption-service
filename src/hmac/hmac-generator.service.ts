// src/encryption/crypto/hmac-generator.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'node:crypto';

@Injectable()
export class HmacGenerator {
  private hmacAlgorithm: string;

  constructor(@Inject(ConfigService) private readonly config: ConfigService) {
    this.hmacAlgorithm = this.config.get<string>('HMAC_ALGORITHM')!;
  }

  public generate(key: Buffer, message: string): string {
    return createHmac(this.hmacAlgorithm, key).update(message).digest('hex');
  }

  public verify(key: Buffer, message: string, expectedHmac: string): boolean {
    const actualHmac = this.generate(key, message);
    return actualHmac === expectedHmac;
  }
}

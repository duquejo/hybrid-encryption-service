import type { HmacGeneratorService } from '@/domain/port/output/encryption-service.interface';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'node:crypto';

@Injectable()
export class HmacGenerator implements HmacGeneratorService {
  private hmacAlgorithm: string;

  constructor(private readonly config: ConfigService) {
    this.hmacAlgorithm = this.config.get<string>('HMAC_ALGORITHM')!;
  }

  public generate(key: Buffer, message: string): string {
    return createHmac(this.hmacAlgorithm, key).update(message).digest('base64');
  }

  public verify(key: Buffer, message: string, expectedHmac: string): boolean {
    return this.generate(key, message) === expectedHmac;
  }
}

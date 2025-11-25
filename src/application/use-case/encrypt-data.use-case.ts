import { EncryptedData } from '@/domain/dto/encrypted-data.dto';
import type { EncryptUseCase } from '@/domain/port/input/encrypt-use-case.interface';
import { CompressionStrategy } from '@/domain/port/output/compression-service.interface';
import {
  AesEncryptorService,
  HmacGeneratorService,
  RsaKeyManagerService,
} from '@/domain/port/output/encryption-service.interface';
import { StringUtils } from '@/infrastructure/config/utils/stringUtils';
import { Inject, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class EncryptDataUseCaseImpl implements EncryptUseCase {
  constructor(
    @Inject(AesEncryptorService)
    private readonly aesEncryptor: AesEncryptorService,
    @Inject(RsaKeyManagerService)
    private readonly rsaKeyManager: RsaKeyManagerService,
    @Inject(HmacGeneratorService)
    private readonly hmacGenerator: HmacGeneratorService,
    @Inject(CompressionStrategy)
    private readonly compression: CompressionStrategy,
  ) {}

  public encrypt(data: string): string {
    const aesKey = this.aesEncryptor.generateKey();
    const iv = this.aesEncryptor.generateIv();

    const encryptedPayload = this.aesEncryptor.encrypt(data, aesKey, iv);

    const encryptedIv = iv.toString('base64');

    const encryptedAesKey = this.rsaKeyManager
      .encryptKey(aesKey)
      .toString('base64');

    const hmacMessage = StringUtils.concat(
      encryptedPayload,
      encryptedAesKey,
      encryptedIv,
    );

    const hmac = this.hmacGenerator.generate(aesKey, hmacMessage);

    const result = {
      d: encryptedPayload,
      k: encryptedAesKey,
      i: encryptedIv,
      h: hmac,
    };
    const instance = plainToInstance(EncryptedData, result);
    return this.compression.compress(JSON.stringify(instance));
  }
}

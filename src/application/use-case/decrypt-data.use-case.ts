import { EncryptedData } from '@/domain/dto/encrypted-data.dto';
import type { DecryptUseCase } from '@/domain/port/input/decrypt-use-case.interface';
import { CompressionStrategy } from '@/domain/port/output/compression-service.interface';
import {
  AesEncryptorService,
  HmacGeneratorService,
  RsaKeyManagerService,
} from '@/domain/port/output/encryption-service.interface';
import { Inject, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class DecryptDataUseCaseImpl implements DecryptUseCase {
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

  public decrypt(encryptedData: string): string {
    const unzipped = this.compression.decompress(encryptedData);

    const data = JSON.parse(unzipped) as object;
    const encryptedOutput = plainToInstance(EncryptedData, data);
    const decryptedKey = this.rsaKeyManager.decryptKey(
      Buffer.from(encryptedOutput.k, 'base64'),
    );

    const expectedHmacMessage = this.concatMessage([
      encryptedOutput.d,
      encryptedOutput.k,
      encryptedOutput.i,
    ]);

    if (
      !this.hmacGenerator.verify(
        decryptedKey,
        expectedHmacMessage,
        encryptedOutput.h,
      )
    ) {
      throw new Error('Data integrity check failed.');
    }

    const iv = Buffer.from(encryptedOutput.i, 'base64');
    const decryptedPayload = this.aesEncryptor.decrypt(
      encryptedOutput.d,
      decryptedKey,
      iv,
    );

    return decryptedPayload;
  }

  private concatMessage(parts: string[]): string {
    return parts.join('');
  }
}

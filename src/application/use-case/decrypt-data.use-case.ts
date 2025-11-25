import { EncryptedData } from '@/domain/dto/encrypted-data.dto';
import type { DecryptUseCase } from '@/domain/port/input/decrypt-use-case.interface';
import { CompressionStrategy } from '@/domain/port/output/compression-service.interface';
import {
  AesEncryptorService,
  HmacGeneratorService,
  RsaKeyManagerService,
} from '@/domain/port/output/encryption-service.interface';
import DecryptException from '@/infrastructure/config/exception/DecryptException';
import { StringUtils } from '@/infrastructure/config/utils/stringUtils';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class DecryptDataUseCaseImpl implements DecryptUseCase {
  private readonly logger = new Logger(DecryptDataUseCaseImpl.name);
  private readonly integrityCheckMessage = 'Data integrity check failed.';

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

    const encryptedAesKey = Buffer.from(encryptedOutput.k, 'base64');
    const decryptedKey = this.rsaKeyManager.decryptKey(encryptedAesKey);

    const hmacMessage = StringUtils.concat(
      encryptedOutput.d,
      encryptedOutput.k,
      encryptedOutput.i,
    );

    if (
      !this.hmacGenerator.verify(decryptedKey, hmacMessage, encryptedOutput.h)
    ) {
      this.logger.error(this.integrityCheckMessage);
      throw new DecryptException(this.integrityCheckMessage);
    }

    const iv = Buffer.from(encryptedOutput.i, 'base64');

    return this.aesEncryptor.decrypt(encryptedOutput.d, decryptedKey, iv);
  }
}

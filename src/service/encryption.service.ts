import { Inject, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  ICompressionStrategy,
  type CompressionStrategy,
} from '../compression/compression.strategy';
import { EncryptedResult } from '../dto/encrypted-result';
import { AesEncryptor } from '../encryption/aes-encryptor.service';
import { RsaKeyManager } from '../encryption/rsa-key-manager.service';
import { HmacGenerator } from '../hmac/hmac-generator.service';

@Injectable()
export class EncryptionService {
  constructor(
    private readonly aesEncryptor: AesEncryptor,
    private readonly rsaKeyManager: RsaKeyManager,
    private readonly hmacGenerator: HmacGenerator,
    @Inject(ICompressionStrategy)
    private readonly compressionStrategy: CompressionStrategy,
  ) {}

  public encrypt(payload: string): string {
    const aesKey = this.aesEncryptor.generateKey();
    const iv = this.aesEncryptor.generateIv();

    const encryptedPayload = this.aesEncryptor.encrypt(payload, aesKey, iv);

    const encryptedIv = iv.toString('hex');

    const encryptedAesKey = this.rsaKeyManager
      .encryptKey(aesKey)
      .toString('hex');

    const hmac = this.hmacGenerator.generate(
      aesKey,
      this.concatMessage([encryptedPayload, encryptedAesKey, encryptedIv]),
    );

    const result = {
      d: encryptedPayload,
      k: encryptedAesKey,
      i: encryptedIv,
      h: hmac,
    };

    const data = plainToInstance(EncryptedResult, result);

    return this.compressionStrategy.compress(JSON.stringify(data));
  }

  public decrypt(encryptedData: string): string {
    const unzipped = this.compressionStrategy.decompress(encryptedData);

    const data = JSON.parse(unzipped) as object;
    const encryptedOutput = plainToInstance(EncryptedResult, data);

    const decryptedKey = this.rsaKeyManager.decryptKey(
      Buffer.from(encryptedOutput.k, 'hex'),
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

    const iv = Buffer.from(encryptedOutput.i, 'hex');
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

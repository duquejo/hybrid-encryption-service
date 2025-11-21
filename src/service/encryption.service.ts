import { Inject, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  CompressionContext,
  ICompressionContext,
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
    @Inject(ICompressionContext)
    private readonly compression: CompressionContext,
  ) {}

  public encrypt(payload: string): string {
    const aesKey = this.aesEncryptor.generateKey();
    const iv = this.aesEncryptor.generateIv();

    const encryptedPayload = this.aesEncryptor.encrypt(payload, aesKey, iv);

    const encryptedIv = iv.toString('base64');

    const encryptedAesKey = this.rsaKeyManager
      .encryptKey(aesKey)
      .toString('base64');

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

    return this.compression.compress(JSON.stringify(data));
  }

  public decrypt(encryptedData: string): string {
    const unzipped = this.compression.decompress(encryptedData);

    const data = JSON.parse(unzipped) as object;
    const encryptedOutput = plainToInstance(EncryptedResult, data);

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

  public decryptInto<T extends object>(
    encryptedData: string,
    classType: new (...args: any[]) => T,
  ): T {
    const decryptedText = this.decrypt(encryptedData);
    return plainToInstance(classType, JSON.parse(decryptedText) as object);
  }

  private concatMessage(parts: string[]): string {
    return parts.join('');
  }
}

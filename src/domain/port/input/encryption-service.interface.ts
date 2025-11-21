export interface AesEncryptorService {
  generateKey(): Buffer;
  generateIv(): Buffer;
  encrypt(plainText: string, key: Buffer, iv: Buffer): string;
  decrypt(ciphertext: string, key: Buffer, iv: Buffer): string;
}

export interface RsaKeyManagerService {
  encryptKey(aesKey: Buffer): Buffer;
  decryptKey(encryptedAesKey: Buffer): Buffer;
}

export interface HmacGeneratorService {
  generate(key: Buffer, message: string): string;
  verify(key: Buffer, message: string, expectedHmac: string): boolean;
}

export const AesEncryptorService = Symbol.for('AesEncryptorService');
export const RsaKeyManagerService = Symbol.for('RsaKeyManagerService');
export const HmacGeneratorService = Symbol.for('HmacGeneratorService');

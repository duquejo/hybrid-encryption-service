import { AesEncryptorService } from '@/domain/port/output/encryption-service.interface';
import { AesEncryptor } from '@/infrastructure/config/encryption/aes-encryptor.service';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import * as crypto from 'node:crypto';

jest.mock('node:crypto');

const mockedCrypto = jest.mocked(crypto);

describe('AesEncryptor unit tests', () => {
  let service: AesEncryptorService;

  const mockCipherUpdate = jest.fn().mockReturnValue('partialEncrypted');
  const mockCipherFinal = jest.fn().mockReturnValue('FinalEncrypted');
  const mockCipherInstance = {
    update: mockCipherUpdate,
    final: mockCipherFinal,
  };

  const mockDecipherUpdate = jest.fn().mockReturnValue('partialDecrypted');
  const mockDecipherFinal = jest.fn().mockReturnValue('FinalDecrypted');
  const mockDecipherInstance = {
    update: mockDecipherUpdate,
    final: mockDecipherFinal,
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  const AES_ALGORITHM = 'aes-256-cbc';
  const KEY_LENGTH = '32';
  const IV_LENGTH = '16';

  beforeEach(async () => {
    mockedCrypto.createCipheriv.mockReturnValue(
      mockCipherInstance as unknown as crypto.CipherGCM,
    );
    mockedCrypto.createDecipheriv.mockReturnValue(
      mockDecipherInstance as unknown as crypto.DecipherGCM,
    );

    mockConfigService.get.mockImplementation((key: string) => {
      const params: Record<string, string> = {
        AES_ALGORITHM,
        KEY_LENGTH,
        IV_LENGTH,
      };
      return params[key] || undefined;
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AesEncryptor,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AesEncryptorService>(AesEncryptor);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    // Assert
    expect(service).toBeDefined();
  });

  it('should read configuration values', () => {
    // Assert
    expect(mockConfigService.get).toHaveBeenCalledWith('KEY_LENGTH');
    expect(mockConfigService.get).toHaveBeenCalledWith('IV_LENGTH');
    expect(mockConfigService.get).toHaveBeenCalledWith('AES_ALGORITHM');
  });

  it('should generate a random key with configured length', () => {
    // Arrange
    const expectedKey = Buffer.from('12345678901234567890123456789012');
    mockedCrypto.randomBytes.mockReturnValue(expectedKey as unknown as void);

    // Act
    const result = service.generateKey();

    // Assert
    expect(result).toBe(expectedKey);
    expect(mockedCrypto.randomBytes).toHaveBeenCalledWith(KEY_LENGTH);
  });

  it('should generate a random IV with configured length', () => {
    // Arrange
    const expectedIv = Buffer.from('1234567890123456');
    mockedCrypto.randomBytes.mockReturnValue(expectedIv as unknown as void);

    // Act
    const result = service.generateIv();

    // Assert
    expect(result).toBe(expectedIv);
    expect(mockedCrypto.randomBytes).toHaveBeenCalledWith(IV_LENGTH);
  });

  it('should encrypt a given string using AES cipher', () => {
    // Arrange
    const plainText = 'Hello, World!';
    const key = Buffer.from('12345678901234567890123456789012');
    const iv = Buffer.from('1234567890123456');

    // Act
    const encryptedText = service.encrypt(plainText, key, iv);

    // Assert
    expect(encryptedText).toBe('partialEncryptedFinalEncrypted');
    expect(mockedCrypto.createCipheriv).toHaveBeenCalledWith(
      AES_ALGORITHM,
      key,
      iv,
    );
    expect(mockedCrypto.createCipheriv).toHaveBeenCalledTimes(1);
    expect(mockCipherUpdate).toHaveBeenCalledWith(plainText, 'utf-8', 'base64');
    expect(mockCipherFinal).toHaveBeenCalledWith('base64');
  });

  it('should decrypt a given ciphertext using AES decipher', () => {
    // Arrange
    const ciphertext = 'encryptedBase64String';
    const key = Buffer.from('12345678901234567890123456789012');
    const iv = Buffer.from('1234567890123456');

    // Act
    const decryptedText = service.decrypt(ciphertext, key, iv);

    // Assert
    expect(decryptedText).toBe('partialDecryptedFinalDecrypted');
    expect(mockedCrypto.createDecipheriv).toHaveBeenCalledWith(
      AES_ALGORITHM,
      key,
      iv,
    );
    expect(mockedCrypto.createDecipheriv).toHaveBeenCalledTimes(1);
    expect(mockDecipherUpdate).toHaveBeenCalledWith(
      ciphertext,
      'base64',
      'utf-8',
    );
    expect(mockDecipherFinal).toHaveBeenCalledWith('utf-8');
  });
});

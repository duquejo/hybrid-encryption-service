import type { RsaKeyManagerService } from '@/domain/port/output/encryption-service.interface';
import { RsaKeyManager } from '@/infrastructure/config/encryption/rsa-key-manager.service';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';

jest.mock('node:fs');
jest.mock('node:crypto');
jest.mock('node:path');

const mockedFs = jest.mocked(fs);
const mockedCrypto = jest.mocked(crypto);
const mockedPath = jest.mocked(path);

describe('RsaKeyManager unit tests', () => {
  let service: RsaKeyManagerService;

  const mockConfigService = {
    get: jest.fn(),
  };

  const PUBLIC_KEY_FILE = 'foo.pem';
  const PRIVATE_KEY_FILE = 'bar.pem';
  const KEYS_PATH = 'baz';

  const MOCK_PUBLIC_KEY = 'foo';
  const MOCK_PRIVATE_KEY = 'bar';

  beforeEach(async () => {
    mockedPath.join.mockReturnValue('mocked/path');

    mockedFs.readFileSync
      .mockReturnValueOnce(MOCK_PUBLIC_KEY)
      .mockReturnValueOnce(MOCK_PRIVATE_KEY);

    mockConfigService.get.mockImplementation((key: string) => {
      const params: Record<string, string> = {
        PUBLIC_KEY_FILE,
        PRIVATE_KEY_FILE,
        KEYS_PATH,
      };
      return params[key] || undefined;
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RsaKeyManager,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<RsaKeyManagerService>(RsaKeyManager);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    // Assert
    expect(service).toBeDefined();
  });

  it('should read configuration values & load files on initialization', () => {
    // Assert
    expect(mockConfigService.get).toHaveBeenCalledWith('PUBLIC_KEY_FILE');
    expect(mockConfigService.get).toHaveBeenCalledWith('PRIVATE_KEY_FILE');
    expect(mockConfigService.get).toHaveBeenCalledWith('KEYS_PATH');

    expect(mockedFs.readFileSync).toHaveBeenCalledTimes(2);
    expect(mockedFs.readFileSync).toHaveBeenCalledWith('mocked/path', 'utf-8');
  });

  it('should encrypt a key using RSA public key', () => {
    // Arrange
    const aesKey = Buffer.from('12345678901234567890123456789012');
    const encryptedKey = Buffer.from('encryptedAesKey');
    mockedCrypto.publicEncrypt.mockReturnValue(encryptedKey);

    // Act
    const result = service.encryptKey(aesKey);

    // Assert
    expect(result).toBe(encryptedKey);
    expect(mockedCrypto.publicEncrypt).toHaveBeenCalledWith(
      MOCK_PUBLIC_KEY,
      aesKey,
    );
  });

  it('should decrypt a key using RSA private key', () => {
    // Arrange
    const encryptedKey = Buffer.from('encryptedAesKey');
    const decryptedKey = Buffer.from('12345678901234567890123456789012');
    mockedCrypto.privateDecrypt.mockReturnValue(decryptedKey);

    // Act
    const result = service.decryptKey(encryptedKey);

    // Assert
    expect(result).toBe(decryptedKey);
    expect(mockedCrypto.privateDecrypt).toHaveBeenCalledWith(
      MOCK_PRIVATE_KEY,
      encryptedKey,
    );
  });
});

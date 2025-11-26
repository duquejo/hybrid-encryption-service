import type { HmacGeneratorService } from '@/domain/port/output/encryption-service.interface';
import { HmacGenerator } from '@/infrastructure/config/encryption/hmac-generator.service';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import * as crypto from 'node:crypto';

jest.mock('node:crypto');

const mockedCrypto = jest.mocked(crypto);

describe('HmacGenerator unit tests', () => {
  let service: HmacGeneratorService;

  const mockHmacUpdate = jest.fn();
  const mockHmacDigest = jest.fn();
  const mockHmacInstance = {
    update: mockHmacUpdate,
    digest: mockHmacDigest,
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  const HMAC_ALGORITHM = 'sha256';

  beforeEach(async () => {
    mockHmacUpdate.mockReturnValue(mockHmacInstance);
    mockHmacDigest.mockReturnValue('mockedHmacBase64');
    mockedCrypto.createHmac.mockReturnValue(
      mockHmacInstance as unknown as crypto.Hmac,
    );

    mockConfigService.get.mockImplementation((key: string) => {
      const params: Record<string, string> = {
        HMAC_ALGORITHM,
      };
      return params[key] || undefined;
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HmacGenerator,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<HmacGeneratorService>(HmacGenerator);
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
    expect(mockConfigService.get).toHaveBeenCalledWith('HMAC_ALGORITHM');
  });

  it('should generate HMAC for a given key and message', () => {
    // Arrange
    const key = Buffer.from('12345678901234567890123456789012');
    const message = 'Hello, World!';

    // Act
    const result = service.generate(key, message);

    // Assert
    expect(result).toBe('mockedHmacBase64');
    expect(mockedCrypto.createHmac).toHaveBeenCalledWith(HMAC_ALGORITHM, key);
    expect(mockHmacUpdate).toHaveBeenCalledWith(message);
    expect(mockHmacDigest).toHaveBeenCalledWith('base64');
  });

  it('should return true when verifying a valid HMAC', () => {
    // Arrange
    const key = Buffer.from('12345678901234567890123456789012');
    const message = 'Hello, World!';
    const expectedHmac = 'mockedHmacBase64';

    // Act
    const result = service.verify(key, message, expectedHmac);

    // Assert
    expect(result).toBe(true);
    expect(mockedCrypto.createHmac).toHaveBeenCalledWith(HMAC_ALGORITHM, key);
  });

  it('should return false when verifying an invalid HMAC', () => {
    // Arrange
    const key = Buffer.from('12345678901234567890123456789012');
    const message = 'Hello, World!';
    const invalidHmac = 'invalidHmacBase64';

    // Act
    const result = service.verify(key, message, invalidHmac);

    // Assert
    expect(result).toBe(false);
    expect(mockedCrypto.createHmac).toHaveBeenCalledWith(HMAC_ALGORITHM, key);
  });
});

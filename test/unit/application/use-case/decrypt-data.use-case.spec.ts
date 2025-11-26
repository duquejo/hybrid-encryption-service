import { DecryptDataUseCaseImpl } from '@/application/use-case/decrypt-data.use-case';
import { DecryptUseCase } from '@/domain/port/input/decrypt-use-case.interface';
import { CompressionStrategy } from '@/domain/port/output/compression-service.interface';
import {
  AesEncryptorService,
  HmacGeneratorService,
  RsaKeyManagerService,
} from '@/domain/port/output/encryption-service.interface';
import { StringUtils } from '@/infrastructure/config/utils/stringUtils';
import { Test, TestingModule } from '@nestjs/testing';

describe('DecryptDataUseCaseImpl unit tests', () => {
  let service: DecryptUseCase;

  const unzippedData = {
    d: 'encryptedPayload',
    k: 'encryptedAesKey',
    i: 'ivVector',
    h: 'hmacValue',
  };
  const compressedData = 'compressed-encrypted-data';
  const decryptedAesKey = Buffer.from('decrypted-aes-key');
  const decryptedData = 'Decrypted payload data';
  const hmacMessage = StringUtils.concat(
    unzippedData.d,
    unzippedData.k,
    unzippedData.i,
  );

  const mockAesEncryptorService = {
    decrypt: jest.fn(),
  };

  const mockRsaKeyManagerService = {
    decryptKey: jest.fn(),
  };

  const mockHmacGeneratorService = {
    verify: jest.fn(),
  };

  const mockCompressionStrategy = {
    decompress: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DecryptDataUseCaseImpl,
        {
          provide: AesEncryptorService,
          useValue: mockAesEncryptorService,
        },
        {
          provide: RsaKeyManagerService,
          useValue: mockRsaKeyManagerService,
        },
        {
          provide: HmacGeneratorService,
          useValue: mockHmacGeneratorService,
        },
        {
          provide: CompressionStrategy,
          useValue: mockCompressionStrategy,
        },
      ],
    }).compile();

    service = module.get<DecryptUseCase>(DecryptDataUseCaseImpl);

    mockCompressionStrategy.decompress.mockReturnValue(
      JSON.stringify(unzippedData),
    );
    mockRsaKeyManagerService.decryptKey.mockReturnValue(decryptedAesKey);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should decrypt a given payload', () => {
    // Arrange
    mockHmacGeneratorService.verify.mockReturnValue(true);
    mockAesEncryptorService.decrypt.mockReturnValue(decryptedData);

    // Act
    const result = service.decrypt(compressedData);

    // Assert
    expect(result).toBe(decryptedData);
    expect(mockCompressionStrategy.decompress).toHaveBeenCalledWith(
      compressedData,
    );
    expect(mockRsaKeyManagerService.decryptKey).toHaveBeenCalledWith(
      Buffer.from(unzippedData.k, 'base64'),
    );
    expect(mockHmacGeneratorService.verify).toHaveBeenCalledWith(
      decryptedAesKey,
      hmacMessage,
      unzippedData.h,
    );
    expect(mockAesEncryptorService.decrypt).toHaveBeenCalledWith(
      unzippedData.d,
      decryptedAesKey,
      Buffer.from(unzippedData.i, 'base64'),
    );
  });

  it("should throw an exception if the payload doesn't satisfies the integrity concerns", () => {
    // Arrange
    mockHmacGeneratorService.verify.mockReturnValue(false);

    // Act & Assert
    expect(() => service.decrypt(compressedData)).toThrow();
    expect(() => service.decrypt(compressedData)).toThrow(
      'Data integrity check failed.',
    );

    expect(mockCompressionStrategy.decompress).toHaveBeenCalledWith(
      compressedData,
    );
    expect(mockRsaKeyManagerService.decryptKey).toHaveBeenCalledWith(
      Buffer.from(unzippedData.k, 'base64'),
    );
    expect(mockHmacGeneratorService.verify).toHaveBeenCalledWith(
      decryptedAesKey,
      hmacMessage,
      unzippedData.h,
    );
    expect(mockAesEncryptorService.decrypt).not.toHaveBeenCalled();
  });
});

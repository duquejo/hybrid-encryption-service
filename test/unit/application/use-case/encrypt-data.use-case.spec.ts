import { EncryptDataUseCaseImpl } from '@/application/use-case/encrypt-data.use-case';
import { EncryptUseCase } from '@/domain/port/input/encrypt-use-case.interface';
import { CompressionStrategy } from '@/domain/port/output/compression-service.interface';
import {
  AesEncryptorService,
  HmacGeneratorService,
  RsaKeyManagerService,
} from '@/domain/port/output/encryption-service.interface';
import { Test, TestingModule } from '@nestjs/testing';

describe('EncryptDataUseCaseImpl unit tests', () => {
  let service: EncryptUseCase;

  const mockAesEncryptorService = {
    generateKey: jest.fn(),
    generateIv: jest.fn(),
    encrypt: jest.fn(),
  };

  const mockRsaKeyManagerService = {
    encryptKey: jest.fn(),
  };

  const mockHmacGeneratorService = {
    generate: jest.fn(),
  };

  const mockCompressionStrategy = {
    compress: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EncryptDataUseCaseImpl,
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

    service = module.get<EncryptUseCase>(EncryptDataUseCaseImpl);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should encrypt a given payload', () => {
    // Arrange
    const dataToEncrypt = 'Test payload data';
    const encryptedData = 'encrypted-data';
    const aesKey = Buffer.from('aes-key');
    const ivVector = Buffer.from('iv-vector');
    const rsaKey = Buffer.from('encrypted-aes-key');
    const hmac = 'hmac-value';
    const compressedResult = 'compressed-data';

    const encryptedResult = {
      d: encryptedData,
      k: rsaKey.toString('base64'),
      i: ivVector.toString('base64'),
      h: hmac,
    };

    mockAesEncryptorService.generateKey.mockReturnValue(aesKey);
    mockAesEncryptorService.generateIv.mockReturnValue(ivVector);

    mockAesEncryptorService.encrypt.mockReturnValue(encryptedData);
    mockRsaKeyManagerService.encryptKey.mockReturnValue(rsaKey);
    mockHmacGeneratorService.generate.mockReturnValue(hmac);
    mockCompressionStrategy.compress.mockReturnValue(compressedResult);

    // Act
    const result = service.encrypt(dataToEncrypt);

    // Assert
    expect(result).toBe(compressedResult);

    expect(mockAesEncryptorService.generateKey).toHaveBeenCalled();
    expect(mockAesEncryptorService.generateIv).toHaveBeenCalled();
    expect(mockAesEncryptorService.encrypt).toHaveBeenCalledWith(
      dataToEncrypt,
      aesKey,
      ivVector,
    );
    expect(mockRsaKeyManagerService.encryptKey).toHaveBeenCalledWith(aesKey);
    expect(mockHmacGeneratorService.generate).toHaveBeenCalled();
    expect(mockCompressionStrategy.compress).toHaveBeenCalledWith(
      JSON.stringify(encryptedResult),
    );
  });
});

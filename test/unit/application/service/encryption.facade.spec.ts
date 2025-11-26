import { EncryptionFacade } from '@/application/service/encryption.facade';
import { DecryptUseCase } from '@/domain/port/input/decrypt-use-case.interface';
import { EncryptUseCase } from '@/domain/port/input/encrypt-use-case.interface';
import { Test, TestingModule } from '@nestjs/testing';

describe('EncryptionFacade unit tests', () => {
  let service: EncryptionFacade;

  const mockEncryptUseCase = {
    encrypt: jest.fn(),
  };

  const mockDecryptUseCase = {
    decrypt: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EncryptionFacade,
        {
          provide: EncryptUseCase,
          useValue: mockEncryptUseCase,
        },
        {
          provide: DecryptUseCase,
          useValue: mockDecryptUseCase,
        },
      ],
    }).compile();

    service = module.get<EncryptionFacade>(EncryptionFacade);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should encrypt data using the facade', () => {
    // Arrange
    const dataToEncrypt = { key: 'value' };
    const encryptedData = 'encrypted-data';
    mockEncryptUseCase.encrypt.mockReturnValue(encryptedData);

    // Act
    const result = service.encrypt(dataToEncrypt);

    // Assert
    expect(result).toBe(encryptedData);
    expect(mockEncryptUseCase.encrypt).toHaveBeenCalledWith(
      JSON.stringify(dataToEncrypt),
    );
  });

  it('should decrypt data using the facade', () => {
    // Arrange
    const encryptedData = 'encrypted-data';
    const decryptedData = 'decrypted-data';
    mockDecryptUseCase.decrypt.mockReturnValue(decryptedData);

    // Act
    const result = service.decrypt(encryptedData);

    // Assert
    expect(result).toBe(decryptedData);
    expect(mockDecryptUseCase.decrypt).toHaveBeenCalledWith(encryptedData);
  });

  it('should decrypt data into a specific class type using the facade', () => {
    // Arrange
    class TestClass {
      key: string;
    }
    const encryptedData = 'encrypted-data';
    const decryptedData = JSON.stringify({ key: 'value' });
    mockDecryptUseCase.decrypt.mockReturnValue(decryptedData);

    // Act
    const result = service.decryptInto(encryptedData, TestClass);

    // Assert
    expect(result).toBeInstanceOf(TestClass);
    expect(result).toHaveProperty('key', 'value');
    expect(mockDecryptUseCase.decrypt).toHaveBeenCalledWith(encryptedData);
  });
});

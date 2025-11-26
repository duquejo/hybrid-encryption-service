import { EncryptionFacade } from '@/application/service/encryption.facade';
import { DecryptPayload } from '@/domain/dto/decrypt-payload.dto';
import { EncryptedPayload } from '@/domain/dto/encrypted-payload.dto';
import { HttpController } from '@/infrastructure/adapter/input/controller/http.controller';
import { Test, TestingModule } from '@nestjs/testing';

describe('HttpController unit tests', () => {
  let controller: HttpController;

  const encryptionFacadeMock = {
    encrypt: jest.fn(),
    decryptInto: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HttpController],
      providers: [
        {
          provide: EncryptionFacade,
          useValue: encryptionFacadeMock,
        },
      ],
    }).compile();

    controller = module.get(HttpController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should encrypt data', () => {
    // Arrange
    const expectedResult = 'some-unecrypted-data';
    const data = new EncryptedPayload('plainTextData', 'mockedHmacBase64');
    encryptionFacadeMock.encrypt.mockReturnValue(expectedResult);

    // Act
    const result = controller.encrypt(data);

    // Assert
    expect(result).toBe(expectedResult);
    expect(encryptionFacadeMock.encrypt).toHaveBeenCalledWith(data);
  });

  it('should decrypt data successfully', () => {
    // Arrange
    const expectedResult = 'some-encryptedData';
    const data = new DecryptPayload(expectedResult);
    encryptionFacadeMock.decryptInto.mockReturnValue(expectedResult);

    // Act
    const result = controller.decrypt(data);

    // Assert
    expect(result).toBe(expectedResult);
    expect(encryptionFacadeMock.decryptInto).toHaveBeenCalledWith(
      data.getToken(),
      EncryptedPayload,
    );
  });

  it('should handle decryption errors gracefully', () => {
    // Arrange
    const data = new DecryptPayload('invalid-encrypted-data');
    encryptionFacadeMock.decryptInto.mockImplementation(() => {
      throw new Error('Decryption failed');
    });

    // Act & Assert
    expect(() => controller.decrypt(data)).toThrow(
      'An unexpected error occurred during decryption',
    );

    expect(encryptionFacadeMock.decryptInto).toHaveBeenCalledWith(
      data.getToken(),
      EncryptedPayload,
    );
  });
});

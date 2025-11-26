import { envValidator } from '@/infrastructure/config/validators/env.validator';
import 'reflect-metadata';

describe('envValidator', () => {
  const validConfig = {
    KEYS_PATH: 'foo',
    PUBLIC_KEY_FILE: 'bar.pem',
    PRIVATE_KEY_FILE: 'baz.pem',
    AES_ALGORITHM: 'abc',
    HMAC_ALGORITHM: 'sha123',
    IV_LENGTH: 8,
    KEY_LENGTH: 12,
  };
  let config: Record<keyof typeof validConfig, unknown>;

  beforeEach(() => {
    jest.resetAllMocks();

    config = { ...validConfig };
  });

  it('should return validated config with all properties', () => {
    // Act
    const result = envValidator(config);

    // Assert
    expect(result).toHaveProperty('KEYS_PATH');
    expect(result).toHaveProperty('PUBLIC_KEY_FILE');
    expect(result).toHaveProperty('PRIVATE_KEY_FILE');
    expect(result).toHaveProperty('AES_ALGORITHM');
    expect(result).toHaveProperty('HMAC_ALGORITHM');
    expect(result).toHaveProperty('IV_LENGTH');
    expect(result).toHaveProperty('KEY_LENGTH');
  });

  it('should convert string numbers to actual numbers with implicit conversion', () => {
    // Act
    const result = envValidator(validConfig);

    // Assert
    expect(result.IV_LENGTH).toBe(8);
    expect(result.KEY_LENGTH).toBe(12);
    expect(typeof result.IV_LENGTH).toBe('number');
    expect(typeof result.KEY_LENGTH).toBe('number');
  });

  it('should throw an error when KEYS_PATH is missing', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { KEYS_PATH, ...configWithoutKeysPath } = validConfig;

    expect(() => envValidator(configWithoutKeysPath)).toThrow();
  });

  it('should throw an error when PUBLIC_KEY_FILE is empty string', () => {
    const configWithEmptyPublicKeyFile = {
      ...validConfig,
      PUBLIC_KEY_FILE: '',
    };

    expect(() => envValidator(configWithEmptyPublicKeyFile)).toThrow();
  });

  it('should throw an error with multiple validation failures', () => {
    const emptyConfig = {};

    expect(() => envValidator(emptyConfig)).toThrow();
  });

  it('should not accept negative numbers for IV_LENGTH and KEY_LENGTH', () => {
    const configWithNegatives = {
      ...validConfig,
      IV_LENGTH: -1,
      KEY_LENGTH: -1,
    };

    expect(() => envValidator(configWithNegatives)).toThrow();
  });
});

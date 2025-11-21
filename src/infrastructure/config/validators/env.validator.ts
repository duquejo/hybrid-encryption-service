import { plainToInstance } from 'class-transformer';
import { IsNotEmpty, IsNumber, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsNotEmpty()
  KEYS_PATH: string;

  @IsNotEmpty()
  PUBLIC_KEY_FILE: string;

  @IsNotEmpty()
  PRIVATE_KEY_FILE: string;

  @IsNotEmpty()
  AES_ALGORITHM: string;

  @IsNotEmpty()
  HMAC_ALGORITHM: string;

  @IsNumber()
  IV_LENGTH: number;

  @IsNumber()
  KEY_LENGTH: number;
}

export function envValidator(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
    validationError: { target: false },
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }
  return validatedConfig;
}

import {
  AesEncryptorService,
  HmacGeneratorService,
  RsaKeyManagerService,
} from '@/domain/port/input/encryption-service.interface';
import { AesEncryptor } from '@/infrastructure/config/encryption/aes-encryptor.service';
import { RsaKeyManager } from '@/infrastructure/config/encryption/rsa-key-manager.service';
import { HmacGenerator } from '@/infrastructure/config/hmac/hmac-generator.service';
import { Provider } from '@nestjs/common';

export const encryptionProvider: Provider[] = [
  {
    provide: AesEncryptorService,
    useClass: AesEncryptor,
  },
  {
    provide: RsaKeyManagerService,
    useClass: RsaKeyManager,
  },
  {
    provide: HmacGeneratorService,
    useClass: HmacGenerator,
  },
];

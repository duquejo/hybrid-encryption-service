import { Module, type Provider } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import {
  CompressionContext,
  ICompressionContext,
} from './compression/compression.strategy';
import { GzipCompressionStrategy } from './compression/gzip-compression.strategy';
import { validate } from './config/env.validation';
import { AesEncryptor } from './encryption/aes-encryptor.service';
import { RsaKeyManager } from './encryption/rsa-key-manager.service';
import { HmacGenerator } from './hmac/hmac-generator.service';
import { EncryptionService } from './service/encryption.service';

const compressionProvider: Provider = {
  provide: ICompressionContext,
  useFactory: () => new CompressionContext(new GzipCompressionStrategy()),
};

@Module({
  imports: [
    ConfigModule.forRoot({
      validate,
    }),
  ],
  controllers: [AppController],
  providers: [
    EncryptionService,
    AesEncryptor,
    RsaKeyManager,
    HmacGenerator,
    compressionProvider,
  ],
})
export class AppModule {}

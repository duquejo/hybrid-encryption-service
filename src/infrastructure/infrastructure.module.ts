import { EncryptionFacade } from '@/application/service/encryption.facade';
import { HttpController } from '@/infrastructure/adapter/input/controller/http.controller';
import { compressionProvider } from '@/infrastructure/config/providers/compression.provider';
import { encryptionProvider } from '@/infrastructure/config/providers/encryption.provider';
import { serviceProvider } from '@/infrastructure/config/providers/service.provider';
import { envValidator } from '@/infrastructure/config/validators/env.validator';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: envValidator,
    }),
  ],
  controllers: [HttpController],
  providers: [
    EncryptionFacade,
    compressionProvider,
    ...encryptionProvider,
    ...serviceProvider,
  ],
  exports: [EncryptionFacade],
})
export class InfrastructureModule {}

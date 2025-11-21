import { EncryptionFacade } from '@/application/service/encryption.facade';
import { compressionProvider } from '@/infrastructure/config/providers/compression.provider';
import { encryptionProvider } from '@/infrastructure/config/providers/encryption.provider';
import { Module } from '@nestjs/common';
import { HttpController } from './adapter/input/controller/http.controller';
import { serviceProvider } from './config/providers/service.provider';

@Module({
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

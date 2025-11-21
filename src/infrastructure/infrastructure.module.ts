import { EncryptionService } from '@/domain/service/encryption.service';
import { HttpController } from '@/infrastructure/adapter/input/controller/http.controller';
import { validate } from '@/infrastructure/config/environment/env-validation';
import { compressionProvider } from '@/infrastructure/config/provider/compression.provider';
import { encryptionProvider } from '@/infrastructure/config/provider/encryption.provider';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
    }),
  ],
  controllers: [HttpController],
  providers: [EncryptionService, compressionProvider, ...encryptionProvider],
})
export class infrastructureModule {}

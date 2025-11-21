import { envValidator } from '@/infrastructure/config/validators/env.validator';
import { InfrastructureModule } from '@/infrastructure/infrastructure.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: envValidator,
    }),
    InfrastructureModule,
  ],
})
export class AppModule {}

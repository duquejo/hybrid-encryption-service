import { Module } from '@nestjs/common';
import { infrastructureModule } from './infrastructure/infrastructure.module';

@Module({
  imports: [infrastructureModule],
})
export class AppModule {}

import { CompressionStrategy } from '@/domain/port/output/compression-service.interface';
import { CompressionContext } from '@/infrastructure/config/compression/compression-context';
import { GzipCompressionStrategy } from '@/infrastructure/config/compression/strategy/gzip-compression.strategy';
import { Provider } from '@nestjs/common';

export const compressionProvider: Provider = {
  provide: CompressionStrategy,
  useFactory: () => new CompressionContext(new GzipCompressionStrategy()),
};

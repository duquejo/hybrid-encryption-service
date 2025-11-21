import { CompressionStrategy } from '@/domain/port/output/compression-service.interface';

export class CompressionContext {
  constructor(private strategy: CompressionStrategy) {}

  public setStrategy(strategy: CompressionStrategy) {
    this.strategy = strategy;
  }

  public compress(data: string): string {
    return this.strategy.compress(data);
  }

  public decompress(data: string): string {
    return this.strategy.decompress(data);
  }
}

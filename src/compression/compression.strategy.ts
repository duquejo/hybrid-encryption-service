export interface CompressionStrategy {
  compress(data: string): string;
  decompress(data: string): string;
}

export const ICompressionContext = Symbol.for('ICompressionContext');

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

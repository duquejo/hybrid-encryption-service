export interface CompressionStrategy {
  compress(data: string): string;
  decompress(data: string): string;
}

export const CompressionStrategy = Symbol.for('CompressionStrategy');

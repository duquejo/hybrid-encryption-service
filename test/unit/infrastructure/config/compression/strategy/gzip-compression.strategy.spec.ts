import { GzipCompressionStrategy } from '@/infrastructure/config/compression/strategy/gzip-compression.strategy';
import * as zlib from 'node:zlib';

jest.mock('node:zlib', () => ({
  gzipSync: jest.fn(),
  gunzipSync: jest.fn(),
}));

describe('GzipCompressionStrategy unit tests', () => {
  let strategy: GzipCompressionStrategy;
  const mockGzipSync = zlib.gzipSync as jest.MockedFunction<
    typeof zlib.gzipSync
  >;
  const mockGunzipSync = zlib.gunzipSync as jest.MockedFunction<
    typeof zlib.gunzipSync
  >;

  beforeEach(() => {
    strategy = new GzipCompressionStrategy();
    jest.clearAllMocks();
  });

  describe('compress', () => {
    it('should compress data and return base64 encoded string', () => {
      // Arrange
      const inputData = 'Hello, World!';
      const compressedBuffer = Buffer.from('compressed-data');
      mockGzipSync.mockReturnValue(compressedBuffer);

      // Act
      const result = strategy.compress(inputData);

      // Assert
      expect(result).toBe(compressedBuffer.toString('base64'));
      expect(mockGzipSync).toHaveBeenCalledTimes(1);
      expect(mockGzipSync).toHaveBeenCalledWith(inputData);
    });

    it('should compress JSON payload', () => {
      // Arrange
      const jsonPayload = JSON.stringify({
        message: 'secret message',
        timestamp: '2025-11-25T00:00:00.000Z',
        token: 'abc123',
      });
      const compressedBuffer = Buffer.from('json-compressed');
      mockGzipSync.mockReturnValue(compressedBuffer);

      // Act
      const result = strategy.compress(jsonPayload);

      // Assert
      expect(result).toBe(compressedBuffer.toString('base64'));
      expect(mockGzipSync).toHaveBeenCalledWith(jsonPayload);
    });
  });

  describe('decompress', () => {
    it('should decompress base64 encoded data', () => {
      // Arrange
      const originalData = 'Hello, World!';
      const base64Input = Buffer.from('compressed-data').toString('base64');
      mockGunzipSync.mockReturnValue(Buffer.from(originalData));

      // Act
      const result = strategy.decompress(base64Input);

      // Assert
      expect(result).toBe(originalData);
      expect(mockGunzipSync).toHaveBeenCalledTimes(1);
      expect(mockGunzipSync).toHaveBeenCalledWith(
        Buffer.from(base64Input, 'base64'),
      );
    });

    it('should decompress and return JSON payload', () => {
      // Arrange
      const jsonPayload = JSON.stringify({
        d: 'encrypted-data',
        k: 'encrypted-key',
        i: 'iv-value',
        h: 'hmac-value',
      });
      const base64Input = Buffer.from('json-compressed').toString('base64');
      mockGunzipSync.mockReturnValue(Buffer.from(jsonPayload));

      // Act
      const result = strategy.decompress(base64Input);

      // Assert
      expect(result).toBe(jsonPayload);
      expect(JSON.parse(result)).toEqual({
        d: 'encrypted-data',
        k: 'encrypted-key',
        i: 'iv-value',
        h: 'hmac-value',
      });
    });

    it('should throw error when gunzipSync fails', () => {
      // Arrange
      const invalidData = 'invalid-base64-data';
      mockGunzipSync.mockImplementation(() => {
        throw new Error('incorrect header check');
      });

      // Act & Assert
      expect(() => strategy.decompress(invalidData)).toThrow(
        'incorrect header check',
      );
      expect(mockGunzipSync).toHaveBeenCalled();
    });
  });
});

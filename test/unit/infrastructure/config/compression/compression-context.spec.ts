/* eslint-disable @typescript-eslint/unbound-method */
import { CompressionStrategy } from '@/domain/port/output/compression-service.interface';
import { CompressionContext } from '@/infrastructure/config/compression/compression-context';

describe('CompressionContext unit tests', () => {
  let compressionContext: CompressionContext;
  let mockStrategy: jest.Mocked<CompressionStrategy>;

  beforeEach(() => {
    mockStrategy = {
      compress: jest.fn(),
      decompress: jest.fn(),
    };
    compressionContext = new CompressionContext(mockStrategy);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('compress', () => {
    it('should delegate compression to the strategy', () => {
      // Arrange
      const inputData = 'test data to compress';
      const expectedOutput = 'compressed-data';
      mockStrategy.compress.mockReturnValue(expectedOutput);

      // Act
      const result = compressionContext.compress(inputData);

      // Assert
      expect(result).toBe(expectedOutput);
      expect(mockStrategy.compress).toHaveBeenCalledTimes(1);
      expect(mockStrategy.compress).toHaveBeenCalledWith(inputData);
    });
  });

  describe('decompress', () => {
    it('should delegate decompression to the strategy', () => {
      // Arrange
      const compressedData = 'compressed-data';
      const expectedOutput = 'original data';
      mockStrategy.decompress.mockReturnValue(expectedOutput);

      // Act
      const result = compressionContext.decompress(compressedData);

      // Assert
      expect(result).toBe(expectedOutput);
      expect(mockStrategy.decompress).toHaveBeenCalledTimes(1);
      expect(mockStrategy.decompress).toHaveBeenCalledWith(compressedData);
    });
  });

  describe('setStrategy', () => {
    it('should switch to a new compression strategy', () => {
      // Arrange
      const newMockStrategy: jest.Mocked<CompressionStrategy> = {
        compress: jest.fn().mockReturnValue('new-compressed'),
        decompress: jest.fn().mockReturnValue('new-decompressed'),
      };
      const inputData = 'test data';

      // Act
      compressionContext.setStrategy(newMockStrategy);
      const compressResult = compressionContext.compress(inputData);
      const decompressResult = compressionContext.decompress('compressed');

      // Assert
      expect(compressResult).toBe('new-compressed');
      expect(decompressResult).toBe('new-decompressed');
      expect(mockStrategy.compress).not.toHaveBeenCalled();
      expect(mockStrategy.decompress).not.toHaveBeenCalled();
      expect(newMockStrategy.compress).toHaveBeenCalledWith(inputData);
      expect(newMockStrategy.decompress).toHaveBeenCalledWith('compressed');
    });
  });
});

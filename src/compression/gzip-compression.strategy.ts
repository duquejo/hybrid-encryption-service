import { Injectable } from '@nestjs/common';
import { gunzipSync, gzipSync } from 'node:zlib';
import { CompressionStrategy } from './compression.strategy';

@Injectable()
export class GzipCompressionStrategy implements CompressionStrategy {
  public compress(data: string): string {
    return gzipSync(data).toString('base64');
  }

  public decompress(data: string): string {
    return gunzipSync(Buffer.from(data, 'base64')).toString();
  }
}

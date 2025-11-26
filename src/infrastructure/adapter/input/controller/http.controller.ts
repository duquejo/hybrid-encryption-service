import { EncryptionFacade } from '@/application/service/encryption.facade';
import { DecryptPayload } from '@/domain/dto/decrypt-payload.dto';
import { EncryptedPayload } from '@/domain/dto/encrypted-payload.dto';
import {
  Body,
  Controller,
  Header,
  HttpCode,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  Post,
} from '@nestjs/common';

@Controller({
  path: 'v1/api',
})
export class HttpController {
  private internalServerErrorMessage =
    'An unexpected error occurred during decryption';

  constructor(private readonly encryptionFacade: EncryptionFacade) {}

  @Post('encrypt')
  @HttpCode(HttpStatus.CREATED)
  @Header('Content-Type', 'application/json')
  encrypt(@Body() data: EncryptedPayload): string {
    return this.encryptionFacade.encrypt(data);
  }

  @Post('decrypt')
  @HttpCode(HttpStatus.OK)
  @Header('Content-Type', 'application/json')
  decrypt(@Body() data: DecryptPayload): EncryptedPayload | HttpException {
    try {
      return this.encryptionFacade.decryptInto(
        data.getToken(),
        EncryptedPayload,
      );
    } catch {
      throw new InternalServerErrorException(this.internalServerErrorMessage);
    }
  }
}

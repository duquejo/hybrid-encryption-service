import { DecryptPayload } from '@/domain/dto/decrypt-payload.dto';
import { EncryptedPayload } from '@/domain/dto/encrypted-payload.dto';
import {
  Body,
  Controller,
  Header,
  HttpException,
  InternalServerErrorException,
  Post,
} from '@nestjs/common';
import { EncryptionFacade } from '../../../../application/service/encryption.facade';

@Controller({
  path: 'v1/api',
})
export class HttpController {
  private internalServerErrorMessage =
    'An unexpected error occurred during decryption';

  constructor(private readonly encryptionFacade: EncryptionFacade) {}

  @Post('encrypt')
  @Header('Content-Type', 'application/json')
  encrypt(@Body() data: EncryptedPayload): string {
    return this.encryptionFacade.encrypt(data);
  }

  @Post('decrypt')
  @Header('Content-Type', 'application/json')
  decrypt(@Body() data: DecryptPayload): EncryptedPayload | HttpException {
    try {
      return this.encryptionFacade.decryptInto(
        data.getToken(),
        EncryptedPayload,
      );
    } catch {
      return new InternalServerErrorException(this.internalServerErrorMessage);
    }
  }
}

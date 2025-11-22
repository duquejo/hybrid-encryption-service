import { Body, Controller, Post } from '@nestjs/common';
import { EncryptionFacade } from '../../../../application/service/encryption.facade';
import { HttpResponse } from '../../../../domain/dto/http-response.dto';

@Controller('v1/api')
export class HttpController {
  private readonly secretMessage = {
    message: 'Este es un mensaje muy secreto',
    timestamp: new Date().toISOString(),
    token: 'asdalsjdkqjwdqjwd123',
  };

  constructor(private readonly encryptionFacade: EncryptionFacade) {}

  // @TODO: Use dto
  @Post('encrypt')
  encrypt() {
    return this.encryptionFacade.encrypt(this.secretMessage);
  }

  // @TODO: Do a DTO
  @Post('decrypt')
  decrypt(@Body() data: { token: string }) {
    return this.encryptionFacade.decryptInto(data.token, HttpResponse);
  }
}

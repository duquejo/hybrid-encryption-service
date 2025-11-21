import { Controller, Logger, Post } from '@nestjs/common';
import { EncryptionFacade } from '../../../../application/service/encryption.facade';
import { HttpResponse } from '../../../../domain/dto/http-response.dto';

@Controller('v1/api')
export class HttpController {
  private readonly logger = new Logger(HttpController.name);

  private readonly secretMessage = {
    message: 'Este es un mensaje muy secreto',
    timestamp: new Date().toISOString(),
    token: 'asdalsjdkqjwdqjwd123',
  };

  constructor(private readonly encryptionFacade: EncryptionFacade) {}

  @Post('encrypt')
  encrypt() {
    const encryptedText = this.encryptionFacade.encrypt(this.secretMessage);
    const decryptedData = this.encryptionFacade.decryptInto(
      encryptedText,
      HttpResponse,
    );
    this.logger.log(decryptedData);
    return decryptedData;
  }
}

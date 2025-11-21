import { Controller, Logger, Post } from '@nestjs/common';
import { HttpResponse } from '../../../../domain/dto/http-response.dto';
import { EncryptionService } from '../../../../domain/service/encryption.service';

@Controller('v1/api')
export class HttpController {
  private readonly logger = new Logger(HttpController.name);

  private readonly secretMessage = JSON.stringify({
    message: 'Este es un mensaje muy secreto',
    timestamp: new Date().toISOString(),
    token: 'asdalsjdkqjwdqjwd123',
  });

  constructor(private readonly encryptionService: EncryptionService) {}

  @Post('encrypt')
  getEncryptMe() {
    const encryptedText = this.encryptionService.encrypt(this.secretMessage);
    this.logger.debug(encryptedText);
    const decryptedData = this.encryptionService.decryptInto(
      encryptedText,
      HttpResponse,
    );
    this.logger.log(decryptedData);
    return decryptedData;
  }
}

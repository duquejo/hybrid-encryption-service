import { Controller, Logger, Post } from '@nestjs/common';
import { Response } from './dto/response';
import { EncryptionService } from './service/encryption.service';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  private readonly secretMessage = JSON.stringify({
    message: 'Este es un mensaje muy secreto',
    timestamp: new Date().toISOString(),
    token: 'asdalsjdkqjwdqjwd123',
  });

  constructor(private readonly encryptionService: EncryptionService) {}

  @Post()
  getHello() {
    const encryptedText = this.encryptionService.encrypt(this.secretMessage);
    this.logger.debug(encryptedText);

    const decryptedData = this.encryptionService.decryptInto(
      encryptedText,
      Response,
    );
    this.logger.log(decryptedData);

    return decryptedData;
  }
}

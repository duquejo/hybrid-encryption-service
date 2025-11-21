import { Controller, Get, Logger } from '@nestjs/common';
import { EncryptionService } from './service/encryption.service';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(private readonly encryptionService: EncryptionService) {}

  @Get()
  getHello() {
    const secretData: any = {
      message: 'Este es un mensaje muy secreto',
      timestamp: new Date().toISOString(),
      token: 'asdalsjdkqjwdqjwd123',
    };

    const encryptedText = this.encryptionService.encrypt(
      JSON.stringify(secretData),
    );
    this.logger.warn('Encrypted Text', encryptedText);

    const decryptedText = this.encryptionService.decrypt(encryptedText);
    this.logger.log('Decrypted Text', decryptedText);
  }
}

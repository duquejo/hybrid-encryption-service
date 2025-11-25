import { DecryptUseCase } from '@/domain/port/input/decrypt-use-case.interface';
import { EncryptUseCase } from '@/domain/port/input/encrypt-use-case.interface';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class EncryptionFacade {
  private readonly logger = new Logger(EncryptionFacade.name);

  constructor(
    @Inject(EncryptUseCase)
    private readonly encryptUseCase: EncryptUseCase,
    @Inject(DecryptUseCase)
    private readonly decryptUseCase: DecryptUseCase,
  ) {}

  public encrypt(data: any): string {
    const dataString = JSON.stringify(data);
    const encryptedToken = this.encryptUseCase.encrypt(dataString);

    this.logger.debug(encryptedToken);

    return encryptedToken;
  }

  public decrypt(encryptedData: string): string {
    return this.decryptUseCase.decrypt(encryptedData);
  }

  public decryptInto<T extends object>(
    encryptedData: string,
    classType: new (...args: any[]) => T,
  ): T {
    const decryptedText = this.decrypt(encryptedData);

    this.logger.debug(decryptedText);

    return plainToInstance(classType, JSON.parse(decryptedText) as object);
  }
}

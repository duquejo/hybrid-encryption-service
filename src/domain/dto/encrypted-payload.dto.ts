import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class EncryptedPayload {
  @IsString()
  private message: string;

  @IsDateString()
  private timestamp: Date;

  @IsNotEmpty()
  private token: string;
}

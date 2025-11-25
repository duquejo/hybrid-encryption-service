import { IsString } from 'class-validator';

export class DecryptPayload {
  @IsString()
  private token: string;

  public getToken(): string {
    return this.token;
  }
}

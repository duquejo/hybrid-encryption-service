import { IsString } from 'class-validator';

export class DecryptPayload {
  @IsString()
  private token: string;

  constructor(token = '') {
    this.token = token;
  }

  public getToken(): string {
    return this.token;
  }
}

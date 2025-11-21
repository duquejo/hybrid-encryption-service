export class EncryptedResult {
  constructor(
    public readonly d: string, // Encrypted Data
    public readonly k: string, // Encrypted AES Key
    public readonly i: string, // Initialization Vector
    public readonly h: string, // HMAC
  ) {}
}

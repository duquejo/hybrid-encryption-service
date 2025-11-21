export interface EncryptUseCase {
  encrypt(data: string): string;
}

export const EncryptUseCase = Symbol('EncryptUseCase');

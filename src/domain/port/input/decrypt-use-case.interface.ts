export interface DecryptUseCase {
  decrypt(data: string): string;
}

export const DecryptUseCase = Symbol('DecryptUseCase');

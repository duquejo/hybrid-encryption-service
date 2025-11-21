import { DecryptDataUseCaseImpl } from '@/application/use-case/decrypt-data.use-case';
import { EncryptDataUseCaseImpl } from '@/application/use-case/encrypt-data.use-case';
import { DecryptUseCase } from '@/domain/port/input/decrypt-use-case.interface';
import { EncryptUseCase } from '@/domain/port/input/encrypt-use-case.interface';
import { Provider } from '@nestjs/common';

export const serviceProvider: Provider[] = [
  {
    provide: EncryptUseCase,
    useClass: EncryptDataUseCaseImpl,
  },
  {
    provide: DecryptUseCase,
    useClass: DecryptDataUseCaseImpl,
  },
];

import { Module } from '@nestjs/common';
import { EstablishSessionResolver } from './resolvers/establish-session.resolver';
import { EstablishSessionUsecase } from './usecases/establish-session.usecase';
import { FirebaseModule } from '../lib/firebase/firebase.module';
import { IsLoggedInResolver } from './resolvers/Is-logged-in.resolver';

@Module({
  imports: [FirebaseModule],
  providers: [
    EstablishSessionResolver,
    EstablishSessionUsecase,
    IsLoggedInResolver,
  ],
  exports: [],
})
export class AuthModule {}

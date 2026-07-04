import { Module } from '@nestjs/common';
import { AuthUserGuard } from './guard-user/auth-user.guard';
import { FirebaseModule } from '../../lib/firebase/firebase.module';
import { AuthAdminGuard } from './guard-admin/auth-admin.guard';

@Module({
  imports: [FirebaseModule],
  providers: [AuthUserGuard, AuthAdminGuard],
  exports: [AuthUserGuard, AuthAdminGuard, FirebaseModule],
})
export class GuardModule {}

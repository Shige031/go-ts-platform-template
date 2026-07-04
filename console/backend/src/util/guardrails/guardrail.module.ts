import { Module } from '@nestjs/common';
import { HasPermissionGuardRail } from './has-permission.guardrail';

@Module({
  imports: [],
  providers: [HasPermissionGuardRail],
  exports: [HasPermissionGuardRail],
})
export class GuardrailModule {}

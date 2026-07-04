import { Module } from '@nestjs/common';
import { ExternalV1Controller } from './external.v1.controller';
import { FindPublishedItemsUsecase } from './items/find-published-items.usecase';

@Module({
  imports: [],
  providers: [FindPublishedItemsUsecase],
  exports: [],
  controllers: [ExternalV1Controller],
})
export class ExternalV1Module {}

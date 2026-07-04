import { Module } from '@nestjs/common';
import { GuardrailModule } from 'src/util/guardrails/guardrail.module';
import { GuardModule } from 'src/util/guards/guard.module';
import { ItemRepository } from './repositories/item.repository';
import { FindItemsUsecase } from './usecases/find-items.usecase';
import { FindItemUsecase } from './usecases/find-item.usecase';
import { CreateItemUsecase } from './usecases/create-item.usecase';
import { UpdateItemUsecase } from './usecases/update-item.usecase';
import { DeleteItemUsecase } from './usecases/delete-item.usecase';
import { ItemResolver } from './resolvers/item.resolver';

@Module({
  imports: [GuardrailModule, GuardModule],
  providers: [
    ItemRepository,
    FindItemsUsecase,
    FindItemUsecase,
    CreateItemUsecase,
    UpdateItemUsecase,
    DeleteItemUsecase,
    ItemResolver,
  ],
  exports: [],
})
export class ItemModule {}

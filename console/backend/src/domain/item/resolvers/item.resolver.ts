import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthUserGuard } from 'src/util/guards/guard-user/auth-user.guard';
import { CurrentUserEntity } from 'src/util/decorators/current-user.decorator';
import type { CurrentUser } from 'src/util/types/user';
import { Item, Items } from '../models/item.model';
import { FindItemsInput } from '../dto/find-items.input';
import { CreateItemInput } from '../dto/create-item.input';
import { UpdateItemInput } from '../dto/update-item.input';
import { FindItemsUsecase } from '../usecases/find-items.usecase';
import { FindItemUsecase } from '../usecases/find-item.usecase';
import { CreateItemUsecase } from '../usecases/create-item.usecase';
import { UpdateItemUsecase } from '../usecases/update-item.usecase';
import { DeleteItemUsecase } from '../usecases/delete-item.usecase';

@Resolver(() => Item)
export class ItemResolver {
  constructor(
    private readonly findItemsUsecase: FindItemsUsecase,
    private readonly findItemUsecase: FindItemUsecase,
    private readonly createItemUsecase: CreateItemUsecase,
    private readonly updateItemUsecase: UpdateItemUsecase,
    private readonly deleteItemUsecase: DeleteItemUsecase,
  ) {}

  @UseGuards(AuthUserGuard)
  @Query(() => Items)
  async items(
    @CurrentUserEntity() currentUser: CurrentUser,
    @Args('input') input: FindItemsInput,
  ): Promise<Items> {
    return await this.findItemsUsecase.handle({ currentUser, input });
  }

  @UseGuards(AuthUserGuard)
  @Query(() => Item)
  async item(
    @CurrentUserEntity() currentUser: CurrentUser,
    @Args('id') id: string,
  ): Promise<Item> {
    return await this.findItemUsecase.handle({ currentUser, id });
  }

  @UseGuards(AuthUserGuard)
  @Mutation(() => Item)
  async createItem(
    @CurrentUserEntity() currentUser: CurrentUser,
    @Args('input') input: CreateItemInput,
  ): Promise<Item> {
    return await this.createItemUsecase.handle({ currentUser, input });
  }

  @UseGuards(AuthUserGuard)
  @Mutation(() => Item)
  async updateItem(
    @CurrentUserEntity() currentUser: CurrentUser,
    @Args('input') input: UpdateItemInput,
  ): Promise<Item> {
    return await this.updateItemUsecase.handle({ currentUser, input });
  }

  @UseGuards(AuthUserGuard)
  @Mutation(() => Boolean)
  async deleteItem(
    @CurrentUserEntity() currentUser: CurrentUser,
    @Args('id') id: string,
  ): Promise<boolean> {
    return await this.deleteItemUsecase.handle({ currentUser, id });
  }
}

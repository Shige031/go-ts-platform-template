import { Injectable } from '@nestjs/common';
import { ItemRepository } from '../repositories/item.repository';
import { CurrentUser } from 'src/util/types/user';
import { CreateItemInput } from '../dto/create-item.input';
import { Item } from '../models/item.model';
import { ItemStatus } from 'src/generated/prisma/enums';

@Injectable()
export class CreateItemUsecase {
  constructor(private readonly itemRepository: ItemRepository) {}

  // 権限チェックが必要な場合は currentUser と HasPermissionGuardRail を利用する
  async handle({
    input,
  }: {
    currentUser: CurrentUser;
    input: CreateItemInput;
  }): Promise<Item> {
    return await this.itemRepository.create({
      data: {
        name: input.name,
        description: input.description,
        status: input.status ?? ItemStatus.DRAFT,
      },
    });
  }
}

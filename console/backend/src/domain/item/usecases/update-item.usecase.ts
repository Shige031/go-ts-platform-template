import { Injectable } from '@nestjs/common';
import { ItemRepository } from '../repositories/item.repository';
import { CurrentUser } from 'src/util/types/user';
import { UpdateItemInput } from '../dto/update-item.input';
import { Item } from '../models/item.model';
import { NotFoundException } from 'src/util/exception/not-found-exception';

@Injectable()
export class UpdateItemUsecase {
  constructor(private readonly itemRepository: ItemRepository) {}

  async handle({
    input,
  }: {
    currentUser: CurrentUser;
    input: UpdateItemInput;
  }): Promise<Item> {
    const existing = await this.itemRepository.find({ id: input.id });
    if (!existing) {
      throw new NotFoundException('アイテムが見つかりません');
    }

    return await this.itemRepository.update({
      id: input.id,
      data: {
        name: input.name,
        description: input.description,
        status: input.status,
      },
    });
  }
}

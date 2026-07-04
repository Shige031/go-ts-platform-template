import { Injectable } from '@nestjs/common';
import { ItemRepository } from '../repositories/item.repository';
import { CurrentUser } from 'src/util/types/user';
import { Item } from '../models/item.model';
import { NotFoundException } from 'src/util/exception/not-found-exception';

@Injectable()
export class FindItemUsecase {
  constructor(private readonly itemRepository: ItemRepository) {}

  async handle({
    id,
  }: {
    currentUser: CurrentUser;
    id: string;
  }): Promise<Item> {
    const item = await this.itemRepository.find({ id });
    if (!item) {
      throw new NotFoundException('アイテムが見つかりません');
    }
    return item;
  }
}

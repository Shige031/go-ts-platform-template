import { Injectable } from '@nestjs/common';
import { ItemRepository } from '../repositories/item.repository';
import { CurrentUser } from 'src/util/types/user';
import { NotFoundException } from 'src/util/exception/not-found-exception';

@Injectable()
export class DeleteItemUsecase {
  constructor(private readonly itemRepository: ItemRepository) {}

  async handle({
    id,
  }: {
    currentUser: CurrentUser;
    id: string;
  }): Promise<boolean> {
    const existing = await this.itemRepository.find({ id });
    if (!existing) {
      throw new NotFoundException('アイテムが見つかりません');
    }

    await this.itemRepository.delete({ id });
    return true;
  }
}

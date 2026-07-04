import { Injectable } from '@nestjs/common';
import { ItemRepository } from '../repositories/item.repository';
import { CurrentUser } from 'src/util/types/user';
import { FindItemsInput } from '../dto/find-items.input';
import { Items } from '../models/item.model';
import {
  buildOffsetPageInfo,
  normalizeOffsetPagination,
} from 'src/util/pagination/pagination';

@Injectable()
export class FindItemsUsecase {
  constructor(private readonly itemRepository: ItemRepository) {}

  // 権限による絞り込みが必要な場合は currentUser と HasPermissionGuardRail を利用する
  async handle({
    input,
  }: {
    currentUser: CurrentUser;
    input: FindItemsInput;
  }): Promise<Items> {
    const { offset, limit } = normalizeOffsetPagination(input.offsetPagination);

    const { items, totalCount } = await this.itemRepository.findMany({
      where: {
        ...(input.status != null ? { status: input.status } : {}),
      },
      offsetPagination: {
        offset,
        limit,
      },
    });

    return {
      nodes: items,
      totalCount,
      pageInfo: buildOffsetPageInfo({
        offset,
        limit,
        totalCount,
        returnedCount: items.length,
      }),
    };
  }
}

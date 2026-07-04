import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/lib/prisma/prisma.service';
import { ItemStatus } from 'src/generated/prisma/enums';

export type PublishedItem = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

/**
 * 外部システム向けに公開中 (PUBLISHED) のアイテム一覧を返すユースケース。
 * 埋め込みウィジェット等、認証なしでアクセスされる想定のため公開情報のみを返すこと。
 */
@Injectable()
export class FindPublishedItemsUsecase {
  constructor(private readonly prisma: PrismaService) {}

  async handle(): Promise<PublishedItem[]> {
    const items = await this.prisma.item.findMany({
      where: { status: ItemStatus.PUBLISHED },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    return items.map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      created_at: item.createdAt.toISOString(),
      updated_at: item.updatedAt.toISOString(),
    }));
  }
}

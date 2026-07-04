import { Injectable } from '@nestjs/common';
import { Item, Prisma } from 'src/generated/prisma/client';
import { PrismaService } from 'src/lib/prisma/prisma.service';
import { OffsetPaginationInput } from 'src/util/pagination/pagination';

@Injectable()
export class ItemRepository {
  constructor(private readonly prisma: PrismaService) {}

  find({ id }: { id: string }): Prisma.PrismaPromise<Item | null> {
    return this.prisma.item.findUnique({
      where: { id },
    });
  }

  async findMany({
    where,
    offsetPagination,
  }: {
    where: Prisma.ItemWhereInput;
    offsetPagination: OffsetPaginationInput;
  }): Promise<{ items: Item[]; totalCount: number }> {
    const { offset, limit } = offsetPagination;
    const orderBy: Prisma.ItemOrderByWithRelationInput[] = [
      { createdAt: 'desc' },
      { id: 'desc' },
    ];

    const [items, totalCount] = await Promise.all([
      this.prisma.item.findMany({
        where,
        orderBy,
        skip: offset,
        take: limit,
      }),
      this.prisma.item.count({ where }),
    ]);

    return { items, totalCount };
  }

  create({
    data,
    trx,
  }: {
    data: Prisma.ItemUncheckedCreateInput;
    trx?: Prisma.TransactionClient;
  }): Prisma.PrismaPromise<Item> {
    return (trx ?? this.prisma).item.create({ data });
  }

  update({
    id,
    data,
    trx,
  }: {
    id: string;
    data: Prisma.ItemUncheckedUpdateInput;
    trx?: Prisma.TransactionClient;
  }): Prisma.PrismaPromise<Item> {
    return (trx ?? this.prisma).item.update({
      where: { id },
      data,
    });
  }

  delete({
    id,
    trx,
  }: {
    id: string;
    trx?: Prisma.TransactionClient;
  }): Prisma.PrismaPromise<Item> {
    return (trx ?? this.prisma).item.delete({
      where: { id },
    });
  }
}

import { Injectable } from '@nestjs/common';
import type { Prisma } from 'src/generated/prisma/client';
import { PrismaService } from 'src/lib/prisma/prisma.service';

export type TransactionClient = Prisma.TransactionClient;

@Injectable()
export class DatastoreTransaction {
  constructor(private readonly prisma: PrismaService) {}

  transaction<T>(func: (trx: TransactionClient) => Promise<T> | T): Promise<T> {
    return this.prisma.$transaction(async (trx: TransactionClient) => {
      return await func(trx);
    });
  }
}

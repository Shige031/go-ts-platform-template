import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { DatastoreTransaction } from './datastore-transaction';

@Global()
@Module({
  providers: [PrismaService, DatastoreTransaction],
  exports: [PrismaService, DatastoreTransaction],
})
export class PrismaModule {}

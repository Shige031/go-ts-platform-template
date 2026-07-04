import 'dotenv/config'; // 環境変数を確実に読み込む
import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '../../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { env } from '../../env';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private readonly pool: Pool;

  constructor() {
    // 1. ドライバアダプターの設定
    const connectionString = env.DATABASE_URL;
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);

    // 2. アダプターを親クラスに渡す
    super({
      adapter,
      log:
        env.NODE_ENV === 'local'
          ? [{ emit: 'event', level: 'query' }, 'info', 'warn', 'error']
          : ['info', 'warn', 'error'],
      errorFormat: 'pretty',
    });

    // Jest などプロセス終了時に open handle を残さないため保持して閉じる
    this.pool = pool;
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    if (env.NODE_ENV === 'local') {
      this.$on('query' as never, (event: Prisma.QueryEvent) => {
        this.logger.log(`Query: ${event.query}`);
        this.logger.log(`Params: ${event.params}`);
        this.logger.log(`Duration: ${event.duration}ms`);
      });
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    await this.pool.end();
  }
}

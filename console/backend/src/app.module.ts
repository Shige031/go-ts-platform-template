import { Module } from '@nestjs/common';
import { PrismaModule } from './lib/prisma/prisma.module';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import type { Request, Response } from 'express';
import { GuardModule } from './util/guards/guard.module';
import { FirebaseModule } from './lib/firebase/firebase.module';
import { AuthModule } from './auth/auth.module';
import { formatGraphqlError } from './util/exception/format-error';
import { GuardrailModule } from './util/guardrails/guardrail.module';
import { ExternalV1Module } from './external/v1/external.v1.module';
import { env } from './env';
import { ItemModule } from './domain/item/item.module';

@Module({
  imports: [
    PrismaModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      path: '/myapp/graphql',
      // 本番コンテナには src/ が無いので、ファイル書き出しは local のみ
      autoSchemaFile:
        env.NODE_ENV === 'local' ? join(process.cwd(), 'src/schema.gql') : true,
      graphiql: env.NODE_ENV !== 'production',
      context: ({ req, res }: { req: Request; res: Response }) => ({
        req,
        res,
      }),
      formatError: formatGraphqlError,
    }),
    FirebaseModule,
    GuardModule,
    GuardrailModule,
    AuthModule,
    ExternalV1Module,
    ItemModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { env } from './env';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import type { Express } from 'express';
import { ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import {
  ValidationException,
  flattenValidationErrors,
} from 'src/util/exception/validation-exception';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // cookie関係
  const expressApp = app.getHttpAdapter().getInstance() as Express;
  expressApp.set('trust proxy', 1);

  // external API (/myapp/v1/*) のみ CORS を許可する。外部APIは認証なしでアクセス可能。今後要検証
  expressApp.use(
    '/myapp/v1',
    cors({
      origin: true,
      methods: ['GET', 'POST', 'OPTIONS'],
      credentials: false,
    }),
  );

  // Upload対応（GraphQLより先に通る必要あり）
  const { default: graphqlUploadExpress } =
    await import('graphql-upload/graphqlUploadExpress.mjs');

  expressApp.use(
    '/myapp/graphql',
    graphqlUploadExpress({
      maxFileSize: 20 * 1024 * 1024,
      maxFiles: 1,
    }),
  );

  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: false,
      forbidNonWhitelisted: false,
      exceptionFactory: (errors: ValidationError[]) => {
        const description = flattenValidationErrors(errors);
        return new ValidationException('Validation failed', description, false);
      },
    }),
  );

  await app.listen(env.PORT);
}
void bootstrap();

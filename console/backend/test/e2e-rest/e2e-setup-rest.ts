import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import type { ValidationError } from 'class-validator';
import { AppModule } from 'src/app.module';
import { PrismaService } from 'src/lib/prisma/prisma.service';
import {
  ValidationException,
  flattenValidationErrors,
} from 'src/util/exception/validation-exception';
import { cleanupAll } from 'test/e2e-main/e2e-setup';

export function setupE2ERest() {
  let app: INestApplication | undefined;
  let prisma: PrismaService | undefined;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        exceptionFactory: (errors: ValidationError[]) => {
          const description = flattenValidationErrors(errors);
          return new ValidationException(
            'Validation failed',
            description,
            false,
          );
        },
      }),
    );

    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await cleanupAll(prisma);
  });

  afterAll(async () => {
    await cleanupAll(prisma);
    await app?.close();
  });

  return {
    get app() {
      if (!app) throw new Error('App is not initialized yet');
      return app;
    },
    get prisma() {
      if (!prisma) throw new Error('Prisma is not initialized yet');
      return prisma;
    },
  };
}

import {
  ValidationPipe,
  type ExecutionContext,
  type INestApplication,
} from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { ValidationError } from 'class-validator';

import { AppModule } from 'src/app.module';
import { PrismaService } from 'src/lib/prisma/prisma.service';
import { AuthUserGuard } from 'src/util/guards/guard-user/auth-user.guard';
import { AuthAdminGuard } from 'src/util/guards/guard-admin/auth-admin.guard';
import {
  ValidationException,
  flattenValidationErrors,
} from 'src/util/exception/validation-exception';
import type {
  CompanyRole,
  CurrentUser,
  ProjectRole,
} from 'src/util/types/user';

export async function cleanupAll(prisma?: PrismaService): Promise<void> {
  if (!prisma) return;
  // child -> parent の順に消す
  await prisma.item.deleteMany();
}

export function setupE2E(options: {
  baseUser: CurrentUser;
  withAdminGuard?: boolean;
  withUploadMiddleware?: boolean;
  configureTestingModule?: (builder: any) => any;
}) {
  let app: INestApplication | undefined;
  let prisma: PrismaService | undefined;

  const baseUser = options.baseUser;
  let currentUser: CurrentUser = {
    ...baseUser,
    companyRoles: { ...(baseUser.companyRoles ?? {}) },
    projectRoles: { ...(baseUser.projectRoles ?? {}) },
  };

  const resetUser = () => {
    currentUser = {
      ...baseUser,
      companyRoles: { ...(baseUser.companyRoles ?? {}) },
      projectRoles: { ...(baseUser.projectRoles ?? {}) },
    };
  };

  const setProjectRole = (projectId: string, role: ProjectRole) => {
    currentUser = {
      ...currentUser,
      projectRoles: { ...(currentUser.projectRoles ?? {}), [projectId]: role },
    };
  };
  const setCompanyRole = (companyId: string, role: CompanyRole) => {
    currentUser = {
      ...currentUser,
      companyRoles: { ...(currentUser.companyRoles ?? {}), [companyId]: role },
    };
  };
  const setUserRole = (role: CurrentUser['role']) => {
    currentUser = { ...currentUser, role };
  };

  beforeEach(async () => {
    resetUser();
    await cleanupAll(prisma);
  });

  beforeAll(async () => {
    let builder: any = Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(AuthUserGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const ctx = GqlExecutionContext.create(context).getContext<{
            req: { currentUser?: CurrentUser };
          }>();
          ctx.req.currentUser = currentUser;
          return true;
        },
      });

    if (options.withAdminGuard ?? true) {
      builder = builder.overrideGuard(AuthAdminGuard).useValue({
        canActivate: (context: ExecutionContext) => {
          const ctx = GqlExecutionContext.create(context).getContext<{
            req: { currentUser?: CurrentUser };
          }>();
          ctx.req.currentUser = currentUser;
          return currentUser.role === 'operator';
        },
      });
    }

    if (options.configureTestingModule) {
      builder = options.configureTestingModule(builder);
    }

    const moduleFixture: TestingModule = await builder.compile();
    app = moduleFixture.createNestApplication();

    if (options.withUploadMiddleware) {
      const expressApp = app.getHttpAdapter().getInstance() as any;
      const { default: graphqlUploadExpress } =
        await import('graphql-upload/graphqlUploadExpress.mjs');
      expressApp.use(
        '/myapp/graphql',
        graphqlUploadExpress({
          maxFileSize: 20 * 1024 * 1024,
          maxFiles: 1,
        }),
      );
    }

    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: false,
        forbidNonWhitelisted: false,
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
    get currentUser() {
      return currentUser;
    },
    resetUser,
    setProjectRole,
    setCompanyRole,
    setUserRole,
  };
}

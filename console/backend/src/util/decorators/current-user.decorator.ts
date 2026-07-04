import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { CurrentUser } from '../types/user';
import type { RequestWithCurrentUser } from '../guards/guard-user/auth-user.guard';

export const CurrentUserEntity = createParamDecorator(
  (data: unknown, context: ExecutionContext): CurrentUser | undefined =>
    GqlExecutionContext.create(context).getContext<{
      req: RequestWithCurrentUser;
    }>().req.currentUser,
);

import { ForbiddenException, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ExecutionContext } from '@nestjs/common';
import {
  AuthUserGuard,
  RequestWithCurrentUser,
} from '../guard-user/auth-user.guard';

@Injectable()
export class AuthAdminGuard extends AuthUserGuard {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isAuthenticated = await super.canActivate(context);
    if (!isAuthenticated) return false;

    const gql = GqlExecutionContext.create(context);
    const { req } = gql.getContext<{ req: RequestWithCurrentUser }>();

    if (req.currentUser?.role !== 'operator') {
      throw new ForbiddenException('Admin access required');
    }

    return true;
  }
}

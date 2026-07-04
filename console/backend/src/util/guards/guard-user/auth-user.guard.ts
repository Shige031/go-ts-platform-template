import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { FirebaseAdminService } from '../../../lib/firebase/firebase-admin.service';
import type { Request } from 'express';
import type { CurrentUser, UserRole } from '../../types/user';

export type RequestWithCurrentUser = Request & {
  currentUser?: CurrentUser;
};

@Injectable()
export class AuthUserGuard implements CanActivate {
  constructor(private readonly firebase: FirebaseAdminService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const gql = GqlExecutionContext.create(context);
    const { req } = gql.getContext<{ req: RequestWithCurrentUser }>();

    const cookieName = 'firebase_session';
    const cookies = req.cookies as
      | Record<string, string | undefined>
      | undefined;
    const sessionCookie: string | undefined = cookies?.[cookieName];
    if (!sessionCookie)
      throw new UnauthorizedException(`missing ${cookieName}`);

    try {
      const decoded = await this.firebase
        .auth()
        .verifySessionCookie(sessionCookie, true);

      // テンプレートでは Firebase トークンの情報のみでユーザーを構成する。
      // 権限情報を外部システムで管理する場合はここで取得処理を差し込むこと。
      const rawName: unknown = decoded['name'];
      const rawRole: unknown = decoded['role'];
      req.currentUser = {
        id: decoded.uid,
        email: decoded.email,
        name: typeof rawName === 'string' ? rawName : '',
        role: this.toUserRole(rawRole),
        companyRoles: {},
        projectRoles: {},
      };
      return true;
    } catch (error) {
      throw new UnauthorizedException(`invalid session: ${error}`);
    }
  }

  private toUserRole(raw: unknown): UserRole {
    return raw === 'operator' ? 'operator' : 'client';
  }
}

import { Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthUserGuard } from '../../util/guards/guard-user/auth-user.guard';

@Resolver()
export class IsLoggedInResolver {
  @UseGuards(AuthUserGuard)
  @Query(() => Boolean)
  isLoggedIn(): boolean {
    return true;
  }
}

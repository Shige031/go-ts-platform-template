import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { EstablishSession } from '../models/establish-session.model';
import { EstablishSessionUsecase } from '../usecases/establish-session.usecase';
import type { Response } from 'express';

@Resolver(() => EstablishSession)
export class EstablishSessionResolver {
  constructor(
    private readonly establishSessionUsecase: EstablishSessionUsecase,
  ) {}

  @Mutation(() => EstablishSession)
  async establishSession(
    @Args('idToken') idToken: string,
    @Context('res') res: Response,
  ): Promise<EstablishSession> {
    const expiresIn = 60 * 60 * 24 * 5 * 1000;
    const { sessionCookie } = await this.establishSessionUsecase.handle({
      idToken,
      expiresIn,
    });

    res.cookie('firebase_session', sessionCookie, {
      maxAge: expiresIn,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return {
      ok: true,
    };
  }
}

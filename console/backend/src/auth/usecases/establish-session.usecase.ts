import { Injectable, UnauthorizedException } from '@nestjs/common';
import { FirebaseAdminService } from 'src/lib/firebase/firebase-admin.service';

@Injectable()
export class EstablishSessionUsecase {
  constructor(private readonly firebase: FirebaseAdminService) {}

  async handle({
    idToken,
    expiresIn,
  }: {
    idToken: string;
    expiresIn: number;
  }): Promise<{ sessionCookie: string }> {
    await this.firebase
      .auth()
      .verifyIdToken(idToken)
      .catch(() => {
        throw new UnauthorizedException('Invalid ID Token');
      });

    const sessionCookie = await this.firebase
      .auth()
      .createSessionCookie(idToken, { expiresIn });

    return { sessionCookie };
  }
}

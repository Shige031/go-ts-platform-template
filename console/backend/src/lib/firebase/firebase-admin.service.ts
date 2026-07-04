import { Injectable } from '@nestjs/common';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env } from '../../env';

@Injectable()
export class FirebaseAdminService {
  private readonly app =
    getApps().length === 0
      ? initializeApp({ projectId: env.FIREBASE_PROJECT_ID })
      : getApp();

  auth() {
    return getAuth(this.app);
  }
}

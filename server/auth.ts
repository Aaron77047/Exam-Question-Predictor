import fs from 'fs';
import path from 'path';
import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';

export interface AuthenticatedUser {
  uid: string;
  emailVerified: boolean;
  signInProvider?: string;
}

export interface AuthenticatedRequest extends Request {
  auth?: AuthenticatedUser;
}

export type VerifyIdTokenFn = (idToken: string) => Promise<DecodedIdToken>;

function resolveFirebaseProjectId(): string {
  if (process.env.FIREBASE_PROJECT_ID) {
    return process.env.FIREBASE_PROJECT_ID.trim();
  }

  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as { projectId?: string };
    if (
      parsed.projectId &&
      parsed.projectId !== 'remixed-project-id'
    ) {
      return parsed.projectId;
    }
  } catch {
    // Fall through to error if neither env var nor valid config file exists
  }

  throw new Error(
    'Firebase projectId is not configured. Set FIREBASE_PROJECT_ID or configure firebase-applet-config.json.'
  );
}

export function createFirebaseTokenVerifier(): VerifyIdTokenFn {
  const projectId = resolveFirebaseProjectId();
  const app = getApps().length
    ? getApp()
    : initializeApp({ projectId });
  const adminAuth = getAuth(app);

  // Verifying ID tokens works on any Firebase project (including Starter Tier) without IAM.
  return (idToken: string) => adminAuth.verifyIdToken(idToken);
}

export function extractBearerToken(authHeader: unknown): string | null {
  if (typeof authHeader !== 'string') return null;
  const match = authHeader.match(/^Bearer\s+(\S+)$/i);
  if (!match) return null;
  const token = match[1];
  if (!token || token.length > 8192) return null;
  return token;
}

export function createRequireFirebaseAuth(verifyIdToken: VerifyIdTokenFn) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      return res.status(401).json({
        error: 'Authentication required. Please sign in and try again.',
      });
    }

    try {
      const decoded = await verifyIdToken(token);
      if (!decoded || typeof decoded.uid !== 'string' || !decoded.uid) {
        return res.status(401).json({
          error: 'Authentication required. Please sign in and try again.',
        });
      }

      const signInProvider = decoded.firebase?.sign_in_provider;
      const emailVerified = Boolean(decoded.email_verified);

      // If email/password auth is used, require verified email; allow federated / null-email identities when valid token is present.
      if (signInProvider === 'password' && !emailVerified) {
        return res.status(403).json({
          error: 'Please verify your email address before running analysis.',
        });
      }

      req.auth = {
        uid: decoded.uid,
        emailVerified,
        signInProvider,
      };
      return next();
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : 'auth/invalid-token';
      console.warn('Firebase token verification rejected', { code });
      return res.status(401).json({
        error: 'Invalid or expired authentication session. Please sign in again.',
      });
    }
  };
}

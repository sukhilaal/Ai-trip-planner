import admin from "firebase-admin";
import { env } from "../config/env";
import { AppError } from "../middleware/error.middleware";

let initialized = false;
let configured = false;

const initFirebaseAdmin = (): void => {
  if (initialized) return;
  initialized = true;

  if (admin.apps.length > 0) {
    configured = true;
    return;
  }

  if (
    env.FIREBASE_PROJECT_ID &&
    env.FIREBASE_CLIENT_EMAIL &&
    env.FIREBASE_PRIVATE_KEY
  ) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: env.FIREBASE_PROJECT_ID,
          clientEmail: env.FIREBASE_CLIENT_EMAIL,
          privateKey: env.FIREBASE_PRIVATE_KEY,
        }),
      });
      configured = true;
      console.log("Firebase Admin SDK initialized");
    } catch (error) {
      configured = false;
      console.error(
        "Firebase Admin SDK failed to initialize:",
        error instanceof Error ? error.message : String(error)
      );
    }
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      admin.initializeApp();
      configured = true;
      console.log("Firebase Admin SDK initialized via GOOGLE_APPLICATION_CREDENTIALS");
    } catch {
      configured = false;
    }
  } else if (env.NODE_ENV !== "test") {
    console.warn(
      "Firebase Admin SDK is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY."
    );
  }
};

export const isFirebaseConfigured = (): boolean => {
  initFirebaseAdmin();
  return configured;
};

export async function verifyFirebaseToken(idToken: string) {
  initFirebaseAdmin();
  if (!configured) {
    throw new AppError(
      "Firebase authentication is not configured on the server. Please configure Firebase Admin credentials.",
      503
    );
  }

  try {
    return await admin.auth().verifyIdToken(idToken, true);
  } catch (error) {
    throw new AppError(
      `Invalid or expired Firebase ID token: ${error instanceof Error ? error.message : "verification failed"}`,
      401
    );
  }
}

export default { isFirebaseConfigured, verifyFirebaseToken };

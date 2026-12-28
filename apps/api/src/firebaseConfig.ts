import { existsSync } from "fs";
import path from "path";
import admin from "firebase-admin";
import { requireEnv } from "./env";

const databaseURL = requireEnv("FIREBASE_DATABASE_URL");

const serviceAccountPath = path.resolve(
  process.cwd(),
  process.env.GOOGLE_APPLICATION_CREDENTIALS || "serviceAccountKey.json",
);

if (!existsSync(serviceAccountPath)) {
  throw new Error(
    `Firebase service account key not found at ${serviceAccountPath}. ` +
      "Put serviceAccountKey.json into apps/api or set GOOGLE_APPLICATION_CREDENTIALS to its path.",
  );
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccountPath),
  databaseURL,
});

const db = admin.firestore();

export { admin, db };

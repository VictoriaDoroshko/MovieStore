import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config();

/** Stops the server at boot with a clear message. Never prints the value. */
export const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (value) return value;
  throw new Error(
    `Missing environment variable ${name}. Add it to apps/api/.env.local (see .env.example).`,
  );
};

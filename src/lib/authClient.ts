import { createAuthClient } from "@neon/auth";

const authUrl = process.env.EXPO_PUBLIC_NEON_AUTH_URL;

if (!authUrl) {
  throw new Error("EXPO_PUBLIC_NEON_AUTH_URL is missing from .env.local");
}

export const authClient = createAuthClient(authUrl);

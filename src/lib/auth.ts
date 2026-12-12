import { EncryptJWT, jwtDecrypt } from "jose";
export const SESSION_COOKIE_NAME = "junto_ops_session";
export interface SessionPayload { authenticated: true; accessToken: string; }
async function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Configure SESSION_SECRET with at least 32 random characters.");
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret)));
}
export async function createSessionToken(accessToken: string) {
  return new EncryptJWT({ authenticated: true, accessToken }).setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt().setExpirationTime("1h").encrypt(await secretKey());
}
export async function verifySessionToken(token?: string | null): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtDecrypt(token, await secretKey());
    return payload.authenticated === true && typeof payload.accessToken === "string" ? payload as unknown as SessionPayload : null;
  } catch { return null; }
}

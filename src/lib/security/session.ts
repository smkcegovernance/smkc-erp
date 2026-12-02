import "server-only";
import { createHash, randomBytes } from "node:crypto";

export function generateOpaqueToken(byteLength: number = 32): string {
  return randomBytes(byteLength).toString("base64url");
}

export function hashOpaqueTokenSha256(rawToken: string): string {
  return createHash("sha256").update(rawToken, "utf8").digest("hex");
}

export interface SessionCookieAttributes {
  httpOnly: true;
  secure: boolean;
  sameSite: "lax";
  path: "/";
  maxAge: number;
}

/**
 * Builds cookie attributes for administrative sessions.
 * Uses `Secure: true` in HTTPS/production; permits loopback HTTP only in explicit dev/test.
 */
export function buildAdminSessionCookieAttributes(
  maxAgeSeconds: number,
  isProductionOrHttps: boolean
): SessionCookieAttributes {
  return {
    httpOnly: true,
    secure: isProductionOrHttps,
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

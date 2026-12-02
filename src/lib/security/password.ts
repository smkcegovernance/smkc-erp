import "server-only";
import { argon2, randomBytes, timingSafeEqual } from "node:crypto";

export interface Argon2idOptions {
  memoryKiB: number;
  passes: number;
  parallelism: number;
  tagLengthBytes: number;
}

export const DEFAULT_ARGON2ID_OPTIONS: Argon2idOptions = {
  memoryKiB: 19456, // 19 MiB (OWASP Password Storage Cheat Sheet baseline)
  passes: 2,
  parallelism: 1,
  tagLengthBytes: 32,
};

function deriveArgon2idKey(
  password: string,
  salt: Buffer,
  options: Argon2idOptions
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    argon2(
      "argon2id",
      {
        message: Buffer.from(password, "utf8"),
        nonce: salt,
        memory: options.memoryKiB,
        passes: options.passes,
        parallelism: options.parallelism,
        tagLength: options.tagLengthBytes,
      },
      (error, derivedKey) => {
        if (error || !derivedKey) {
          reject(error ?? new Error("Argon2id key derivation failed."));
          return;
        }
        resolve(derivedKey);
      }
    );
  });
}

/**
 * Hashes a password using native Node.js Argon2id with a unique 16-byte cryptographic salt.
 * Does NOT impose legacy 8-character truncation.
 */
export async function hashPasswordArgon2id(
  plaintextPassword: string,
  options: Argon2idOptions = DEFAULT_ARGON2ID_OPTIONS
): Promise<string> {
  if (typeof plaintextPassword !== "string" || plaintextPassword.length < 1) {
    throw new Error("Password must be a non-empty string.");
  }

  const salt = randomBytes(16);
  const hash = await deriveArgon2idKey(plaintextPassword, salt, options);

  return [
    "$argon2id",
    "v=19",
    `m=${options.memoryKiB},t=${options.passes},p=${options.parallelism}`,
    salt.toString("base64url"),
    hash.toString("base64url"),
  ].join("$");
}

/**
 * Verifies a plaintext password against a stored PHC-formatted Argon2id hash
 * using constant-time `timingSafeEqual`.
 */
export async function verifyPasswordArgon2id(
  plaintextPassword: string,
  storedHash: string
): Promise<boolean> {
  if (
    typeof plaintextPassword !== "string" ||
    typeof storedHash !== "string" ||
    plaintextPassword.length === 0
  ) {
    return false;
  }

  const parts = storedHash.split("$");
  // Expected: ["", "argon2id", "v=19", "m=...,t=...,p=...", "<salt>", "<hash>"]
  if (parts.length !== 6 || parts[1] !== "argon2id" || parts[2] !== "v=19") {
    return false;
  }

  const paramMatch = /^m=(\d+),t=(\d+),p=(\d+)$/.exec(parts[3] ?? "");
  if (!paramMatch) {
    return false;
  }

  const memoryKiB = Number(paramMatch[1]);
  const passes = Number(paramMatch[2]);
  const parallelism = Number(paramMatch[3]);
  const salt = Buffer.from(parts[4] ?? "", "base64url");
  const expectedHash = Buffer.from(parts[5] ?? "", "base64url");

  if (
    !Number.isFinite(memoryKiB) ||
    !Number.isFinite(passes) ||
    !Number.isFinite(parallelism) ||
    salt.length < 8 ||
    expectedHash.length < 16
  ) {
    return false;
  }

  const actualHash = await deriveArgon2idKey(plaintextPassword, salt, {
    memoryKiB,
    passes,
    parallelism,
    tagLengthBytes: expectedHash.length,
  });

  if (actualHash.length !== expectedHash.length) {
    return false;
  }

  return timingSafeEqual(actualHash, expectedHash);
}

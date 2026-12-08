import { argon2, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { ApiError } from "./errors.ts";

export function hashTokenSha256(raw: string): string {
  return createHash("sha256").update(raw, "utf8").digest("hex");
}

export function generateOpaqueToken(bytes: number = 32): string {
  return randomBytes(bytes).toString("base64url");
}

function deriveArgon2id(
  password: string,
  salt: Buffer,
  memory: number,
  passes: number,
  parallelism: number,
  tagLength: number
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    argon2(
      "argon2id",
      {
        message: Buffer.from(password, "utf8"),
        nonce: salt,
        memory,
        passes,
        parallelism,
        tagLength,
      },
      (err, key) => {
        if (err || !key) {
          reject(err ?? new Error("Argon2id derivation failed"));
          return;
        }
        resolve(key);
      }
    );
  });
}

export async function hashPasswordArgon2id(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await deriveArgon2id(password, salt, 19456, 2, 1, 32);
  return `$argon2id$v=19$m=19456,t=2,p=1$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

export async function verifyPasswordArgon2id(
  password: string,
  storedHash: string
): Promise<boolean> {
  if (!password || !storedHash) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 6 || parts[1] !== "argon2id" || parts[2] !== "v=19") {
    return false;
  }
  const m = /^m=(\d+),t=(\d+),p=(\d+)$/.exec(parts[3] ?? "");
  if (!m) return false;
  const salt = Buffer.from(parts[4] ?? "", "base64url");
  const expected = Buffer.from(parts[5] ?? "", "base64url");
  if (salt.length < 8 || expected.length < 16) return false;

  const actual = await deriveArgon2id(
    password,
    salt,
    Number(m[1]),
    Number(m[2]),
    Number(m[3]),
    expected.length
  );
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, { hits: number[]; blockedUntil: number }>();

  consume(
    key: string,
    maxAttempts: number,
    windowMs: number,
    blockMs: number,
    nowMs: number = Date.now(),
    recordHit: boolean = true
  ): void {
    const entry = this.buckets.get(key) ?? { hits: [], blockedUntil: 0 };
    if (entry.blockedUntil > nowMs) {
      throw new ApiError({
        code: "RATE_LIMIT_EXCEEDED",
        messageEn: "Too many requests. Please wait before retrying.",
        messageMr: "खूप जास्त विनंत्या आल्या आहेत. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.",
      });
    }
    if (entry.blockedUntil > 0 && nowMs >= entry.blockedUntil) {
      entry.blockedUntil = 0;
      entry.hits = [];
    }

    const cutoff = nowMs - windowMs;
    entry.hits = entry.hits.filter((t) => t > cutoff);
    if (entry.hits.length >= maxAttempts) {
      entry.blockedUntil = nowMs + blockMs;
      this.buckets.set(key, entry);
      throw new ApiError({
        code: "RATE_LIMIT_EXCEEDED",
        messageEn: "Too many requests. Please wait before retrying.",
        messageMr: "खूप जास्त विनंत्या आल्या आहेत. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.",
      });
    }
    if (recordHit) {
      entry.hits.push(nowMs);
    }
    this.buckets.set(key, entry);
  }

  reset(key: string): void {
    this.buckets.delete(key);
  }
}

export function logStructuredApiEvent(entry: {
  level: "INFO" | "WARN" | "ERROR";
  route: string;
  method: string;
  statusCode: number;
  durationMs: number;
  correlationId: string;
  actorId?: string;
  outcome: string;
}): void {
  // Strictly structured metadata only: zero passwords, tokens, OTPs, or applicant bodies.
  process.stdout.write(
    `${JSON.stringify({
      ts: new Date().toISOString(),
      ...entry,
    })}\n`
  );
}

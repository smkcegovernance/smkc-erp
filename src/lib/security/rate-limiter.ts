import "server-only";
import { BackendError } from "@/lib/backend/errors";

export interface RateLimitRuleConfig {
  maxAttempts: number;
  windowMs: number;
  blockDurationMs: number;
}

interface BucketEntry {
  timestamps: number[];
  blockedUntilMs: number | null;
}

export interface RateLimitCheckResult {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSeconds: number;
}

/**
 * In-memory sliding-window rate limiter for isolated Phase 3 testing and local dev.
 *
 * Production deployments behind reverse proxies MUST use durable/shared rate-limit
 * storage (e.g. Redis or Oracle-backed store) and strictly validated trusted-proxy IP headers.
 */
export class InMemoryRateLimiter {
  private readonly buckets = new Map<string, BucketEntry>();

  checkAndRecord(
    key: string,
    rule: RateLimitRuleConfig,
    nowMs: number = Date.now(),
    recordAttempt: boolean = true
  ): RateLimitCheckResult {
    const entry = this.buckets.get(key) ?? {
      timestamps: [],
      blockedUntilMs: null,
    };

    if (entry.blockedUntilMs !== null && nowMs < entry.blockedUntilMs) {
      return {
        allowed: false,
        remainingAttempts: 0,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((entry.blockedUntilMs - nowMs) / 1000)
        ),
      };
    }

    if (entry.blockedUntilMs !== null && nowMs >= entry.blockedUntilMs) {
      entry.blockedUntilMs = null;
      entry.timestamps = [];
    }

    const cutoff = nowMs - rule.windowMs;
    entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

    if (entry.timestamps.length >= rule.maxAttempts) {
      entry.blockedUntilMs = nowMs + rule.blockDurationMs;
      this.buckets.set(key, entry);
      return {
        allowed: false,
        remainingAttempts: 0,
        retryAfterSeconds: Math.max(1, Math.ceil(rule.blockDurationMs / 1000)),
      };
    }

    if (recordAttempt) {
      entry.timestamps.push(nowMs);
    }
    this.buckets.set(key, entry);

    return {
      allowed: true,
      remainingAttempts: Math.max(0, rule.maxAttempts - entry.timestamps.length),
      retryAfterSeconds: 0,
    };
  }

  reset(key: string): void {
    this.buckets.delete(key);
  }
}

export function assertRateLimitAllowed(
  result: RateLimitCheckResult,
  actionLabelEn: string,
  actionLabelMr: string
): void {
  if (!result.allowed) {
    throw new BackendError({
      code: "UNAUTHORIZED_OPERATION",
      httpStatus: 429,
      messageEn: `Too many ${actionLabelEn} attempts. Please wait ${result.retryAfterSeconds} seconds before retrying.`,
      messageMr: `${actionLabelMr} चे खूप जास्त प्रयत्न झाले आहेत. कृपया ${result.retryAfterSeconds} सेकंदांनी पुन्हा प्रयत्न करा.`,
    });
  }
}

/**
 * Extracts a conservative client bucket key without trusting arbitrary spoofable
 * `X-Forwarded-For` headers unless an explicit trusted proxy environment opts in.
 */
export function resolveRateLimitClientKey(
  request: Request,
  trustProxyHeaders: boolean = false
): string {
  if (trustProxyHeaders) {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
      const firstIp = forwarded.split(",")[0]?.trim();
      if (firstIp) return `ip:${firstIp}`;
    }
  }
  const host = request.headers.get("host") ?? "local";
  return `host:${host}`;
}

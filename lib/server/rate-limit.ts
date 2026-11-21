import "server-only";

import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";

export interface RateLimitOptions {
  scope?: string;
  maxRequests?: number;
  windowSeconds?: number;
}

let lastRateLimitCleanupAt = 0;

export async function checkMutationRateLimit(
  userId: string,
  requestMethod: string,
  routeScope: string,
  options: RateLimitOptions = {},
) {
  await cleanupExpiredRateLimits();

  const maxRequests = options.maxRequests ?? 60;
  const windowSeconds = options.windowSeconds ?? 60;
  const windowMs = windowSeconds * 1000;
  const now = Date.now();
  const windowStartMs = Math.floor(now / windowMs) * windowMs;
  const windowStart = new Date(windowStartMs);
  const windowEndMs = windowStartMs + windowMs;
  const expiresAt = new Date(windowEndMs + 24 * 60 * 60 * 1000);
  const method = requestMethod.toUpperCase();
  const route = options.scope ?? routeScope;
  const key = createHash("sha256")
    .update(`${userId}:${method}:${route}`)
    .digest("hex");

  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "api_rate_limits" AS existing_bucket
      ("key", "windowStart", "count", "expiresAt")
    VALUES (${key}, ${windowStart}, 1, ${expiresAt})
    ON CONFLICT ("key") DO UPDATE SET
      "windowStart" = EXCLUDED."windowStart",
      "count" = CASE
        WHEN existing_bucket."windowStart" = EXCLUDED."windowStart"
          THEN existing_bucket."count" + 1
        ELSE 1
      END,
      "expiresAt" = EXCLUDED."expiresAt"
    RETURNING "count"
  `;

  const count = rows[0]?.count ?? 0;
  if (count <= maxRequests) return null;

  const retryAfter = Math.max(1, Math.ceil((windowEndMs - now) / 1000));
  return Response.json(
    { error: "Muitas requisições. Tente novamente em instantes." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}

async function cleanupExpiredRateLimits() {
  const now = Date.now();
  if (now - lastRateLimitCleanupAt < 15 * 60 * 1000) return;
  lastRateLimitCleanupAt = now;

  await Promise.all([
    prisma.apiRateLimit.deleteMany({
      where: { expiresAt: { lt: new Date(now) } },
    }),
    prisma.$executeRaw`
      DELETE FROM "rateLimit"
      WHERE "lastRequest" < ${BigInt(now - 24 * 60 * 60 * 1000)}
    `,
  ]);
}

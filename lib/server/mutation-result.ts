import "server-only";

import type { auth } from "@/lib/auth/server";

export type MutationActor = {
  user: NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>["user"];
};

export type MutationResult = {
  statusCode: number;
  message: string;
  data?: unknown;
};

export function mutationError(
  message: string,
  statusCode: number,
): MutationResult {
  return { statusCode, message };
}

export function mutationSuccess(
  body: { message: string; data?: unknown },
  options?: { status: number },
): MutationResult {
  return { statusCode: options?.status ?? 200, ...body };
}

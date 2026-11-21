import "server-only";

import { auth } from "@/lib/auth";
import {
  checkMutationRateLimit,
  type RateLimitOptions,
} from "@/lib/server/rate-limit";

type ApiSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;
type ApiRole = ApiSession["user"]["role"];

export function apiError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

async function checkApiRateLimit(
  userId: string,
  request: Request,
  options: RateLimitOptions = {},
) {
  return checkMutationRateLimit(
    userId,
    request.method,
    normalizeApiPath(new URL(request.url).pathname),
    options,
  );
}

function normalizeApiPath(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const routeSegments = segments.slice(0, 4);
  if (segments.length > routeSegments.length) routeSegments.push(":id");
  return `/${routeSegments.join("/")}`;
}

export async function authorizeApiRequest(
  request: Request,
  allowedRoles?: readonly ApiRole[],
  rateLimitOptions?: RateLimitOptions,
): Promise<
  | { session: ApiSession; response?: never }
  | { session?: never; response: Response }
> {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session) {
    return { response: apiError("Não autenticado.", 401) };
  }

  const rateLimitResponse = await checkApiRateLimit(
    session.user.id,
    request,
    rateLimitOptions,
  );
  if (rateLimitResponse) return { response: rateLimitResponse };

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return { response: apiError("Acesso negado.", 403) };
  }

  return { session };
}

export function assertSameOrigin(request: Request): Response | null {
  const origin = request.headers.get("origin");

  if (!origin) {
    return apiError("Origem da requisição não informada.", 403);
  }

  try {
    if (new URL(origin).origin !== new URL(request.url).origin) {
      return apiError("Origem da requisição não permitida.", 403);
    }
  } catch {
    return apiError("Origem da requisição inválida.", 403);
  }

  return null;
}


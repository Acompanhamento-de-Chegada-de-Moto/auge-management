import type {
  Breadcrumb,
  ErrorEvent,
  EventHint,
  RequestEventData,
} from "@sentry/nextjs";

const SENSITIVE_KEY =
  /(password|passwd|secret|token|auth|cookie|session|authorization|cpf|document|documento|email|phone|telefone|name|nome|seller|chassi|chassis|address|endereco|city|cidade|birth|nascimento)/i;

function redactString(value: string): string {
  if (/@/.test(value)) return "[FilteredEmail]";
  const digits = value.replace(/\D/g, "");
  if (digits.length === 11) return "[FilteredDocument]";
  if (digits.length >= 8 && digits.length <= 14 && /\d{3,}/.test(value)) {
    return "[FilteredNumber]";
  }
  return value.length > 200 ? `${value.slice(0, 200)}…` : value;
}

function scrubValue(value: unknown, key?: string, depth = 0): unknown {
  if (value == null) return value;
  if (depth > 6) return "[DepthLimit]";
  if (key && SENSITIVE_KEY.test(key)) return "[Filtered]";
  if (typeof value === "string") return redactString(value);
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) {
    if (depth > 2) return `[Array:${value.length}]`;
    return value
      .slice(0, 20)
      .map((item) => scrubValue(item, undefined, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>).slice(
      0,
      50,
    )) {
      out[k] = scrubValue(v, k, depth + 1);
    }
    return out;
  }
  return "[Unsupported]";
}

function scrubRequest(request: RequestEventData | undefined) {
  if (!request) return request;
  return {
    ...request,
    cookies: undefined,
    data: request.data ? scrubValue(request.data) : undefined,
    query_string:
      typeof request.query_string === "string"
        ? "[Filtered]"
        : request.query_string,
    headers: request.headers
      ? Object.fromEntries(
          Object.entries(request.headers).map(([k, v]) => [
            k,
            SENSITIVE_KEY.test(k) ? "[Filtered]" : v,
          ]),
        )
      : undefined,
  };
}

export function scrubSentryEvent<T extends ErrorEvent>(
  event: T,
  _hint: EventHint,
): T {
  return {
    ...event,
    request: scrubRequest(event.request),
    user: event.user?.id ? { id: event.user.id } : undefined,
    extra: event.extra
      ? (scrubValue(event.extra) as Record<string, unknown>)
      : undefined,
    contexts: event.contexts
      ? (scrubValue(event.contexts) as ErrorEvent["contexts"])
      : undefined,
    breadcrumbs: event.breadcrumbs?.map(scrubBreadcrumb),
  };
}

function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
  return {
    ...breadcrumb,
    message:
      typeof breadcrumb.message === "string"
        ? redactString(breadcrumb.message)
        : breadcrumb.message,
    data: breadcrumb.data
      ? (scrubValue(breadcrumb.data) as Record<string, unknown>)
      : undefined,
  };
}

export function scrubBreadcrumbEvent(
  breadcrumb: Breadcrumb,
): Breadcrumb | null {
  if (breadcrumb.category === "console" && breadcrumb.level === "log") {
    return null;
  }
  return scrubBreadcrumb(breadcrumb);
}

export const sentryBaseOptions = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN ?? process.env.SENTRY_DSN,
  enabled: Boolean(
    process.env.NEXT_PUBLIC_SENTRY_DSN ?? process.env.SENTRY_DSN,
  ),
  environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,
  sendDefaultPii: false,
  maxBreadcrumbs: 30,
  beforeSend: scrubSentryEvent,
  beforeBreadcrumb: scrubBreadcrumbEvent,
} as const;

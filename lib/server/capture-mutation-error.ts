import "server-only";

import * as Sentry from "@sentry/nextjs";
import type { MutationActor } from "./mutation-result";

export function captureMutationError(
  error: unknown,
  context: {
    service: string;
    actor?: MutationActor;
    extra?: Record<string, unknown>;
  },
) {
  Sentry.withScope((scope) => {
    scope.setTag("service", context.service);
    if (context.actor) {
      scope.setTag("transport", context.actor.transport);
      scope.setUser({ id: context.actor.user.id });
    }
    if (context.extra) {
      for (const [key, value] of Object.entries(context.extra)) {
        scope.setExtra(key, value);
      }
    }
    Sentry.captureException(error);
  });
}

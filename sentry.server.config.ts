import * as Sentry from "@sentry/nextjs";
import { sentryBaseOptions } from "@/lib/observability/sentry";

Sentry.init({
  ...sentryBaseOptions,
});

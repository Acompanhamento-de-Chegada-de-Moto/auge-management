import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/server";

const authHandlers = toNextJsHandler(auth.handler);

export const { GET, POST } = authHandlers;

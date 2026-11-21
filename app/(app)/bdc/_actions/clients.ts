"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getMotorcycleLookupByChassis } from "@/lib/data/motorcycle";
import { runActionMutation } from "@/lib/server/action-mutation";
import { checkMutationRateLimit } from "@/lib/server/rate-limit";
import { removeClient, updateClient } from "@/lib/services/bdc/client";
import { createClient } from "@/lib/services/bdc/create-client";
import { importClients } from "@/lib/services/bdc/import";

export async function searchMotorcycleByChassisAction(chassis: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Não autenticado.");
  const value = chassis.trim().toUpperCase();
  if (!value || value.length > 17)
    throw new Error("Informe um chassi válido.");
  const limited = await checkMutationRateLimit(
    session.user.id,
    "GET",
    "bdc-motorcycle-search",
  );
  if (limited)
    throw new Error("Muitas consultas. Tente novamente em instantes.");
  return getMotorcycleLookupByChassis(value);
}

export async function createClientAction(input: unknown) {
  return runActionMutation({
    input,
    scope: "bdc-clients",
    method: "POST",
    execute: (actor) => createClient(input, actor),
  });
}

export async function updateClientAction(id: string, input: unknown) {
  return runActionMutation({
    input,
    scope: "bdc-client",
    method: "PUT",
    execute: (actor) => updateClient(input, actor, id),
  });
}

export async function deleteClientAction(id: string) {
  return runActionMutation({
    input: id,
    scope: "bdc-client",
    method: "DELETE",
    execute: (actor) => removeClient(undefined, actor, id),
  });
}

export async function importClientsAction(input: unknown) {
  return runActionMutation({
    input,
    scope: "bdc-import",
    method: "POST",
    import: true,
    execute: (actor) => importClients(input, actor),
  });
}

import "server-only";

import { prisma } from "@/lib/db";

export async function deleteClient(id: string) {
  return prisma.client.deleteMany({
    where: { id },
  });
}

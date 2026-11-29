import "server-only";
import { revalidatePath } from "next/cache";
import { revalidateListingCache } from "@/lib/server/revalidate-listing-cache";

export function revalidateMotorcyclePages() {
  revalidateListingCache();
  for (const path of ["/bdc", "/inventory", "/dashboard"]) revalidatePath(path);
  revalidatePath("/tracking", "layout");
}

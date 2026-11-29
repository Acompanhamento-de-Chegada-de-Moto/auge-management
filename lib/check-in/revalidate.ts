import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { listingCacheTags } from "@/lib/data/listing-cache-tags";
import { revalidateMotorcyclePages } from "@/lib/services/revalidate-motorcycle-pages";

export function revalidateArrivals() {
  revalidateMotorcyclePages();
}

export function revalidateArrivalsFromCron() {
  for (const tag of Object.values(listingCacheTags))
    revalidateTag(tag, { expire: 0 });
  for (const path of ["/bdc", "/inventory", "/dashboard"])
    revalidatePath(path);
  revalidatePath("/tracking", "layout");
}

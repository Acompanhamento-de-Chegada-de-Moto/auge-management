import { updateTag } from "next/cache";
import { listingCacheTags } from "@/lib/data/listing-cache-tags";

export function revalidateListingCache() {
  for (const tag of Object.values(listingCacheTags)) updateTag(tag);
}

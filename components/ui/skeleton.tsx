import { cn } from "@/lib/shared/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("skeleton animate-pulse rounded-xl bg-base-200", className)}
      {...props}
    />
  );
}

export { Skeleton };

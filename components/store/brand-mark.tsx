import { cn } from "@/lib/utils"

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display font-bold tracking-tight text-deep-teal", className)}>
      creestal
      <span className="align-super text-[0.5em] ml-0.5">&reg;</span>
    </span>
  )
}

import Image from "next/image"
import { cn } from "@/lib/utils"

export function BrandMark({
  className,
  variant = "dark",
}: {
  className?: string
  variant?: "dark" | "light"
}) {
  return (
    <Image
      src={variant === "light" ? "/logo/levelsevin-light.png" : "/logo/levelsevin-dark.png"}
      alt="LevelSevin"
      width={2169}
      height={170}
      priority
      className={cn("h-6 w-auto object-contain", className)}
    />
  )
}

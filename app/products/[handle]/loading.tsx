import { Skeleton } from "@/components/ui/skeleton"

export default function ProductDetailLoading() {
  return (
    <div className="site-container py-10 md:py-16 space-y-20">
      <Skeleton className="h-4 w-48 rounded-full" />
      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        <Skeleton className="aspect-square rounded-[32px]" />
        <div className="space-y-5">
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-8 w-24 mt-2" />
          <Skeleton className="h-13 w-full rounded-full mt-4" />
          <Skeleton className="h-3 w-48 mx-auto" />
        </div>
      </div>
    </div>
  )
}

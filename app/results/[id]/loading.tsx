import { Skeleton } from "@/components/ui/skeleton";
import { Zap } from "lucide-react";

export default function ResultsLoading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/50 h-14 flex items-center px-6">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" aria-hidden="true" />
          </div>
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {/* Hero skeleton */}
        <div className="text-center mb-12">
          <Skeleton className="h-6 w-48 mx-auto mb-4 rounded-full" />
          <Skeleton className="h-20 w-64 mx-auto mb-2" />
          <Skeleton className="h-4 w-48 mx-auto mb-8" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

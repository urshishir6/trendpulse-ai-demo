import { Suspense } from "react";
import { AnalyzeTrendClient } from "@/components/analyze/AnalyzeTrendClient";
import { GlassCard } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";

function AnalyzeFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <GlassCard className="p-8">
        <Skeleton className="h-8 w-2/3 max-w-md" />
        <Skeleton className="mt-4 h-14 w-full" />
        <Skeleton className="mt-6 h-12 w-40" />
      </GlassCard>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-72 lg:col-span-2" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={<AnalyzeFallback />}>
      <AnalyzeTrendClient />
    </Suspense>
  );
}

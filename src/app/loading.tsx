import React from "react";
import {
  PageHeaderSkeleton,
  KpiStripSkeleton,
  ChartCardSkeleton,
} from "@/components/ui/skeleton";

export default function RootLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-8">
      <PageHeaderSkeleton />
      <KpiStripSkeleton count={6} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
    </div>
  );
}

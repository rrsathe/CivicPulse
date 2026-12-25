import React from "react";
import {
  ChartCardSkeleton,
  KpiStripSkeleton,
  PageHeaderSkeleton,
} from "@/components/ui/skeleton";

export default function ProjectDetailLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-8">
      <PageHeaderSkeleton />
      <KpiStripSkeleton count={4} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
    </div>
  );
}

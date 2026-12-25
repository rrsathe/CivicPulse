import React from "react";
import {
  ChartCardSkeleton,
  KpiStripSkeleton,
  PageHeaderSkeleton,
  TableSkeleton,
} from "@/components/ui/skeleton";

export default function ContractorsLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-8">
      <PageHeaderSkeleton />
      <KpiStripSkeleton count={4} />
      <ChartCardSkeleton heightClass="h-[340px]" />
      <TableSkeleton rows={8} />
    </div>
  );
}

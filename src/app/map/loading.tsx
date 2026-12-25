import React from "react";
import { MapSkeleton, PageHeaderSkeleton } from "@/components/ui/skeleton";

export default function MapLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-6">
      <PageHeaderSkeleton />
      <MapSkeleton />
    </div>
  );
}

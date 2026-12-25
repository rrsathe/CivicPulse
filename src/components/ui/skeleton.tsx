import React from "react";

export function SkeletonBlock({ className = "h-4 w-full" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-[8px] bg-[#dad0ff]/35 ${className}`}
    />
  );
}

export function PageHeaderSkeleton() {
  return (
    <div className="space-y-3">
      <SkeletonBlock className="h-3 w-40" />
      <SkeletonBlock className="h-10 w-96 max-w-full" />
      <SkeletonBlock className="h-4 w-2/3 max-w-xl" />
    </div>
  );
}

export function KpiStripSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card-hairline p-5 space-y-3">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-8 w-28" />
          <SkeletonBlock className="h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

export function ChartCardSkeleton({ heightClass = "h-[320px]" }: { heightClass?: string }) {
  return (
    <div className="card-hairline p-6 space-y-4">
      <div className="space-y-2">
        <SkeletonBlock className="h-3 w-32" />
        <SkeletonBlock className="h-5 w-56" />
      </div>
      <SkeletonBlock className={`w-full ${heightClass}`} />
    </div>
  );
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="card-hairline p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <SkeletonBlock className="h-9 w-64" />
        <SkeletonBlock className="h-9 w-40" />
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, idx) => (
          <SkeletonBlock key={idx} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}

export function MapSkeleton() {
  return (
    <div className="card-hairline overflow-hidden h-[520px] flex items-center justify-center bg-[#dad0ff]/15">
      <div className="text-center space-y-2">
        <div className="mx-auto h-8 w-8 rounded-full border-2 border-[#7856ff] border-t-transparent animate-spin" />
        <p className="text-xs text-[#797979]">Loading Pune &amp; PCMC geospatial layer…</p>
      </div>
    </div>
  );
}

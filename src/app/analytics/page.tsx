import React, { Suspense } from "react";
import {
  getAllContractors,
  getAllProjects,
  getAllWards,
} from "@/lib/data/repository";
import { AnalyticsDashboard } from "@/components/analytics/analytics-dashboard";
import AnalyticsLoading from "@/app/analytics/loading";

export default function AnalyticsPage() {
  const allProjects = getAllProjects();
  const allContractors = getAllContractors();
  const allWards = getAllWards();

  return (
    <Suspense fallback={<AnalyticsLoading />}>
      <AnalyticsDashboard
        projects={allProjects}
        contractors={allContractors}
        wards={allWards}
      />
    </Suspense>
  );
}

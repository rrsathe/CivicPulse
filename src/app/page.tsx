import React, { Suspense } from "react";
import { getAllContractors, getAllProjects } from "@/lib/data/repository";
import { OverviewDashboard } from "@/components/overview/overview-dashboard";
import RootLoading from "@/app/loading";

export default function HomePage() {
  const allProjects = getAllProjects();
  const allContractors = getAllContractors();

  return (
    <Suspense fallback={<RootLoading />}>
      <OverviewDashboard projects={allProjects} contractors={allContractors} />
    </Suspense>
  );
}

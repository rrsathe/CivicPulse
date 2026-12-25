"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { PublicProject } from "@/types/domain";
import { SkeletonBlock } from "@/components/ui/skeleton";

const ProjectSiteMap = dynamic(
  () => import("./project-site-map").then((mod) => mod.ProjectSiteMap),
  {
    ssr: false,
    loading: () => <SkeletonBlock className="h-[280px] w-full rounded-[12px]" />,
  }
);

export function ProjectSiteMapWrapper({ project }: { project: PublicProject }) {
  return <ProjectSiteMap project={project} />;
}

"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { PublicProject } from "@/types/domain";
import type { MapColorMode } from "@/types/filters";
import { MapSkeleton } from "@/components/ui/skeleton";

const CivicMapCanvas = dynamic(
  () => import("./civic-map-canvas").then((mod) => mod.CivicMapCanvas),
  {
    ssr: false,
    loading: () => <MapSkeleton />,
  }
);

interface CivicMapWrapperProps {
  projects: PublicProject[];
  colorBy: MapColorMode;
  showCorridors: boolean;
  selectedProjectId: string | null;
  onSelectProject: (project: PublicProject) => void;
}

export function CivicMapWrapper(props: CivicMapWrapperProps) {
  return <CivicMapCanvas {...props} />;
}

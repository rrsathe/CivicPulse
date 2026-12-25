"use client";

import React, { useMemo, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  TileLayer,
  Tooltip as LeafletTooltip,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { PublicProject } from "@/types/domain";
import type { MapColorMode } from "@/types/filters";
import {
  MIXPANEL_COLORS,
  MUNICIPALITY_CHART_COLORS,
  PROJECT_STATUS_CHART_COLORS,
} from "@/lib/theme";
import { formatInrCompact } from "@/lib/format";

interface CivicMapCanvasProps {
  projects: PublicProject[];
  colorBy: MapColorMode;
  showCorridors: boolean;
  selectedProjectId: string | null;
  onSelectProject: (project: PublicProject) => void;
}

interface ProjectCluster {
  id: string;
  lat: number;
  lng: number;
  items: PublicProject[];
}

function buildGridClusters(
  projects: PublicProject[],
  zoom: number
): ProjectCluster[] {
  // At zoom >= 13, show individual markers without clustering
  if (zoom >= 13) {
    return projects.map((p) => ({
      id: p.id,
      lat: p.lat,
      lng: p.lng,
      items: [p],
    }));
  }

  const cellSize = zoom <= 10 ? 0.055 : zoom === 11 ? 0.032 : 0.018;
  const buckets = new Map<string, PublicProject[]>();

  for (const p of projects) {
    const gx = Math.floor(p.lat / cellSize);
    const gy = Math.floor(p.lng / cellSize);
    const key = `${gx}:${gy}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.push(p);
    } else {
      buckets.set(key, [p]);
    }
  }

  const clusters: ProjectCluster[] = [];
  for (const [key, items] of buckets.entries()) {
    const lat = items.reduce((acc, p) => acc + p.lat, 0) / items.length;
    const lng = items.reduce((acc, p) => acc + p.lng, 0) / items.length;
    clusters.push({ id: `cluster-${key}`, lat, lng, items });
  }
  return clusters;
}

function ZoomListener({
  onZoomChange,
}: {
  onZoomChange: (zoom: number) => void;
}) {
  const map = useMapEvents({
    zoomend: () => {
      onZoomChange(map.getZoom());
    },
  });
  return null;
}

function ClusterMarker({
  cluster,
  onClusterZoom,
}: {
  cluster: ProjectCluster;
  onClusterZoom: (lat: number, lng: number) => void;
}) {
  const map = useMapEvents({});
  const count = cluster.items.length;
  const delayedCount = cluster.items.filter(
    (p) => p.status === "Delayed" || p.delayDays > 0
  ).length;

  return (
    <CircleMarker
      center={[cluster.lat, cluster.lng]}
      radius={Math.min(26, 13 + count * 1.4)}
      pathOptions={{
        color: MIXPANEL_COLORS.primaryEggplant,
        weight: 2,
        fillColor:
          delayedCount > 0
            ? MIXPANEL_COLORS.accentOrange
            : MIXPANEL_COLORS.primary,
        fillOpacity: 0.85,
      }}
      eventHandlers={{
        click: () => {
          const nextZoom = Math.min(14, map.getZoom() + 2);
          map.setView(L.latLng(cluster.lat, cluster.lng), nextZoom, {
            animate: true,
          });
          onClusterZoom(cluster.lat, cluster.lng);
        },
      }}
    >
      <LeafletTooltip direction="top" opacity={0.96}>
        <div className="text-xs space-y-0.5">
          <div className="font-medium">{count} projects in cluster</div>
          {delayedCount > 0 ? (
            <div className="text-[#661d2d]">{delayedCount} delayed</div>
          ) : null}
          <div className="text-[#797979]">Click to zoom in</div>
        </div>
      </LeafletTooltip>
    </CircleMarker>
  );
}

export function CivicMapCanvas({
  projects,
  colorBy,
  showCorridors,
  selectedProjectId,
  onSelectProject,
}: CivicMapCanvasProps) {
  const [zoom, setZoom] = useState(11);

  const clusters = useMemo(
    () => buildGridClusters(projects, zoom),
    [projects, zoom]
  );

  return (
    <div className="h-[480px] lg:h-[620px] w-full rounded-[16px] overflow-hidden border border-[#cacaca]">
      <MapContainer
        center={[18.568, 73.825]}
        zoom={11}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <ZoomListener onZoomChange={setZoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {showCorridors
          ? projects
              .filter(
                (p) => p.corridorPolyline && p.corridorPolyline.length > 1
              )
              .map((p) => (
                <Polyline
                  key={`line-${p.id}`}
                  positions={p.corridorPolyline!}
                  pathOptions={{
                    color:
                      colorBy === "municipality"
                        ? MUNICIPALITY_CHART_COLORS[p.municipality]
                        : PROJECT_STATUS_CHART_COLORS[p.status] ??
                          MIXPANEL_COLORS.primary,
                    weight: p.id === selectedProjectId ? 6 : 3.5,
                    opacity: p.id === selectedProjectId ? 0.95 : 0.65,
                  }}
                  eventHandlers={{
                    click: () => onSelectProject(p),
                  }}
                />
              ))
          : null}

        {clusters.map((cluster) => {
          if (cluster.items.length > 1) {
            return (
              <ClusterMarker
                key={cluster.id}
                cluster={cluster}
                onClusterZoom={() => setZoom((z) => Math.min(14, z + 2))}
              />
            );
          }

          const p = cluster.items[0];
          if (!p) return null;

          const fillColor =
            colorBy === "municipality"
              ? MUNICIPALITY_CHART_COLORS[p.municipality]
              : PROJECT_STATUS_CHART_COLORS[p.status] ?? MIXPANEL_COLORS.primary;
          const isSelected = p.id === selectedProjectId;

          return (
            <CircleMarker
              key={p.id}
              center={[p.lat, p.lng]}
              radius={isSelected ? 11 : 7.5}
              pathOptions={{
                color: isSelected
                  ? MIXPANEL_COLORS.primaryEggplant
                  : "#ffffff",
                weight: isSelected ? 3 : 1.5,
                fillColor,
                fillOpacity: 0.92,
              }}
              eventHandlers={{
                click: () => onSelectProject(p),
              }}
            >
              <LeafletTooltip direction="top" opacity={0.96}>
                <div className="text-xs space-y-0.5 max-w-[220px]">
                  <div className="text-[10px] text-[#472ba0]">
                    {p.municipality} · {p.tenderId}
                  </div>
                  <div className="font-medium text-[#1f2023] truncate">
                    {p.title}
                  </div>
                  <div className="text-[#797979]">
                    {formatInrCompact(p.revisedCost)} · {p.status}
                  </div>
                </div>
              </LeafletTooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}

"use client";

import React from "react";
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { PublicProject } from "@/types/domain";
import { MIXPANEL_COLORS, PROJECT_STATUS_CHART_COLORS } from "@/lib/theme";

export function ProjectSiteMap({ project }: { project: PublicProject }) {
  const markerColor =
    PROJECT_STATUS_CHART_COLORS[project.status] ?? MIXPANEL_COLORS.primary;

  return (
    <div className="h-[280px] w-full rounded-[12px] overflow-hidden border border-[#cacaca]">
      <MapContainer
        center={[project.lat, project.lng]}
        zoom={13}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        {project.corridorPolyline && project.corridorPolyline.length > 1 ? (
          <Polyline
            positions={project.corridorPolyline}
            pathOptions={{
              color: MIXPANEL_COLORS.primary,
              weight: 5,
              opacity: 0.85,
            }}
          />
        ) : null}
        <CircleMarker
          center={[project.lat, project.lng]}
          radius={10}
          pathOptions={{
            color: MIXPANEL_COLORS.primaryEggplant,
            weight: 2,
            fillColor: markerColor,
            fillOpacity: 0.9,
          }}
        >
          <Popup>
            <div className="text-xs space-y-1">
              <div className="font-medium">{project.tenderId}</div>
              <div>{project.title}</div>
              <div>{project.wardName}</div>
            </div>
          </Popup>
        </CircleMarker>
      </MapContainer>
    </div>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { PublicProject } from "@/types/domain";
import { ensureMapLibreWorker } from "@/lib/maplibre";
import { MIXPANEL_COLORS, PROJECT_STATUS_CHART_COLORS } from "@/lib/theme";

const OPENFREEMAP_POSITRON = "https://tiles.openfreemap.org/styles/positron";

function createSitePopupNode(project: PublicProject): HTMLElement {
  const root = document.createElement("div");
  root.className = "space-y-1 text-xs max-w-[230px]";

  const tender = document.createElement("div");
  tender.className = "text-[10px] uppercase tracking-[1.2px] text-[#dad0ff]";
  tender.textContent = project.tenderId;

  const title = document.createElement("div");
  title.className = "text-white font-normal leading-snug";
  title.textContent = project.title;

  const ward = document.createElement("div");
  ward.className = "text-[#dad0ff]/80";
  ward.textContent = `${project.wardName} · ${project.status}`;

  root.append(tender, title, ward);
  return root;
}

export function ProjectSiteMap({ project }: { project: PublicProject }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    ensureMapLibreWorker();

    const markerColor =
      PROJECT_STATUS_CHART_COLORS[project.status] ?? MIXPANEL_COLORS.primary;

    const map = new maplibregl.Map({
      container,
      style: OPENFREEMAP_POSITRON,
      center: [project.lng, project.lat],
      zoom: 13,
      scrollZoom: false,
      attributionControl: { compact: true },
    });

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right"
    );

    const popup = new maplibregl.Popup({
      closeButton: true,
      closeOnClick: true,
      offset: 12,
    });

    map.on("error", (ev) => {
      if (ev.error) {
        setMapError("Unable to load OpenFreeMap vector tiles or WebGL context.");
      }
    });

    map.on("load", () => {
      setMapError(null);
      map.resize();
      if (project.corridorPolyline && project.corridorPolyline.length > 1) {
        map.addSource("site-corridor", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: project.corridorPolyline.map(([lat, lng]) => [
                lng,
                lat,
              ]),
            },
          },
        });

        map.addLayer({
          id: "site-corridor-line",
          type: "line",
          source: "site-corridor",
          layout: {
            "line-cap": "round",
            "line-join": "round",
          },
          paint: {
            "line-color": MIXPANEL_COLORS.primary,
            "line-width": 5,
            "line-opacity": 0.85,
          },
        });
      }

      map.addSource("site-point", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {
            id: project.id,
          },
          geometry: {
            type: "Point",
            coordinates: [project.lng, project.lat],
          },
        },
      });

      map.addLayer({
        id: "site-point-circle",
        type: "circle",
        source: "site-point",
        paint: {
          "circle-radius": 9,
          "circle-color": markerColor,
          "circle-stroke-color": MIXPANEL_COLORS.primaryEggplant,
          "circle-stroke-width": 2,
          "circle-opacity": 0.94,
        },
      });

      map.on("click", "site-point-circle", () => {
        popup
          .setLngLat([project.lng, project.lat])
          .setDOMContent(createSitePopupNode(project))
          .addTo(map);
      });

      map.on("mouseenter", "site-point-circle", () => {
        map.getCanvas().style.cursor = "pointer";
      });

      map.on("mouseleave", "site-point-circle", () => {
        map.getCanvas().style.cursor = "";
      });
    });

    return () => {
      popup.remove();
      map.remove();
    };
  }, [project]);

  return (
    <div className="relative h-[280px] w-full rounded-[12px] overflow-hidden border border-[#cacaca]">
      <div ref={containerRef} className="h-full w-full" />
      {mapError ? (
        <div className="absolute bottom-2 left-2 right-2 rounded-[8px] bg-[#661d2d] px-3 py-1.5 text-[11px] text-[#ffd7cf]">
          {mapError}
        </div>
      ) : null}
    </div>
  );
}

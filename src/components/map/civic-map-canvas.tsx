"use client";

import React, { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { PublicProject } from "@/types/domain";
import type { MapColorMode } from "@/types/filters";
import { ensureMapLibreWorker } from "@/lib/maplibre";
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

type BasemapStyleId = "positron" | "liberty";

const OPENFREEMAP_STYLES: Record<BasemapStyleId, { label: string; url: string }> = {
  positron: {
    label: "Positron",
    url: "https://tiles.openfreemap.org/styles/positron",
  },
  liberty: {
    label: "Liberty",
    url: "https://tiles.openfreemap.org/styles/liberty",
  },
};

interface ProjectPointProperties {
  id: string;
  municipality: string;
  tenderId: string;
  title: string;
  status: string;
  costLabel: string;
  color: string;
  isDelayed: number;
}

interface CorridorProperties {
  id: string;
  color: string;
}

function getProjectColor(project: PublicProject, colorBy: MapColorMode): string {
  if (colorBy === "municipality") {
    return MUNICIPALITY_CHART_COLORS[project.municipality];
  }
  return PROJECT_STATUS_CHART_COLORS[project.status] ?? MIXPANEL_COLORS.primary;
}

function buildProjectsGeoJson(
  projects: PublicProject[],
  colorBy: MapColorMode
): GeoJSON.FeatureCollection<GeoJSON.Point, ProjectPointProperties> {
  return {
    type: "FeatureCollection",
    features: projects.map((p) => ({
      type: "Feature",
      properties: {
        id: p.id,
        municipality: p.municipality,
        tenderId: p.tenderId,
        title: p.title,
        status: p.status,
        costLabel: formatInrCompact(p.revisedCost),
        color: getProjectColor(p, colorBy),
        isDelayed: p.status === "Delayed" || p.delayDays > 0 ? 1 : 0,
      },
      geometry: {
        type: "Point",
        coordinates: [p.lng, p.lat],
      },
    })),
  };
}

function buildCorridorsGeoJson(
  projects: PublicProject[],
  colorBy: MapColorMode
): GeoJSON.FeatureCollection<GeoJSON.LineString, CorridorProperties> {
  return {
    type: "FeatureCollection",
    features: projects
      .filter((p) => p.corridorPolyline && p.corridorPolyline.length > 1)
      .map((p) => ({
        type: "Feature",
        properties: {
          id: p.id,
          color: getProjectColor(p, colorBy),
        },
        geometry: {
          type: "LineString",
          coordinates: (p.corridorPolyline ?? []).map(([lat, lng]) => [lng, lat]),
        },
      })),
  };
}

function createProjectTooltipNode(props: {
  municipality: string;
  tenderId: string;
  title: string;
  costLabel: string;
  status: string;
}): HTMLElement {
  const root = document.createElement("div");
  root.className = "space-y-0.5 text-xs max-w-[230px]";

  const meta = document.createElement("div");
  meta.className = "text-[10px] uppercase tracking-[1.2px] text-[#dad0ff]";
  meta.textContent = `${props.municipality} · ${props.tenderId}`;

  const title = document.createElement("div");
  title.className = "text-white font-normal truncate";
  title.textContent = props.title;

  const sub = document.createElement("div");
  sub.className = "text-[#dad0ff]/85";
  sub.textContent = `${props.costLabel} · ${props.status}`;

  root.append(meta, title, sub);
  return root;
}

function createClusterTooltipNode(count: number, delayedCount: number): HTMLElement {
  const root = document.createElement("div");
  root.className = "space-y-0.5 text-xs";

  const heading = document.createElement("div");
  heading.className = "text-white font-normal";
  heading.textContent = `${count} projects in cluster`;

  root.append(heading);

  if (delayedCount > 0) {
    const delayed = document.createElement("div");
    delayed.className = "text-[#ff8e75]";
    delayed.textContent = `${delayedCount} delayed`;
    root.append(delayed);
  }

  const hint = document.createElement("div");
  hint.className = "text-[#dad0ff]/80";
  hint.textContent = "Click to zoom in";
  root.append(hint);

  return root;
}

export function CivicMapCanvas({
  projects,
  colorBy,
  showCorridors,
  selectedProjectId,
  onSelectProject,
}: CivicMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [basemap, setBasemap] = useState<BasemapStyleId>("positron");
  const [mapError, setMapError] = useState<string | null>(null);

  const projectsRef = useRef(projects);
  const colorByRef = useRef(colorBy);
  const showCorridorsRef = useRef(showCorridors);
  const selectedIdRef = useRef(selectedProjectId);
  const onSelectProjectRef = useRef(onSelectProject);

  useEffect(() => {
    projectsRef.current = projects;
  }, [projects]);

  useEffect(() => {
    colorByRef.current = colorBy;
  }, [colorBy]);

  useEffect(() => {
    showCorridorsRef.current = showCorridors;
  }, [showCorridors]);

  useEffect(() => {
    selectedIdRef.current = selectedProjectId;
  }, [selectedProjectId]);

  useEffect(() => {
    onSelectProjectRef.current = onSelectProject;
  }, [onSelectProject]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    ensureMapLibreWorker();

    const map = new maplibregl.Map({
      container,
      style: OPENFREEMAP_STYLES.positron.url,
      center: [73.825, 18.568],
      zoom: 11,
      attributionControl: { compact: true },
    });
    mapRef.current = map;

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right"
    );

    const hoverPopup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 10,
    });

    map.on("error", (ev) => {
      if (ev.error) {
        setMapError("Unable to load OpenFreeMap vector tiles or WebGL context.");
      }
    });

    const installDataLayers = () => {
      setMapError(null);
      map.resize();
      const currentProjects = projectsRef.current;
      const currentColorBy = colorByRef.current;
      const selectedId = selectedIdRef.current ?? "";

      if (map.getSource("corridors")) {
        map.removeLayer("corridor-lines");
        map.removeSource("corridors");
      }
      if (map.getSource("projects")) {
        map.removeLayer("unclustered-points");
        map.removeLayer("cluster-count");
        map.removeLayer("clusters");
        map.removeSource("projects");
      }

      map.addSource("corridors", {
        type: "geojson",
        data: buildCorridorsGeoJson(currentProjects, currentColorBy),
      });

      map.addLayer({
        id: "corridor-lines",
        type: "line",
        source: "corridors",
        layout: {
          "line-cap": "round",
          "line-join": "round",
          visibility: showCorridorsRef.current ? "visible" : "none",
        },
        paint: {
          "line-color": ["get", "color"],
          "line-width": ["case", ["==", ["get", "id"], selectedId], 6, 3.5],
          "line-opacity": ["case", ["==", ["get", "id"], selectedId], 0.95, 0.65],
        },
      });

      map.addSource("projects", {
        type: "geojson",
        data: buildProjectsGeoJson(currentProjects, currentColorBy),
        cluster: true,
        clusterMaxZoom: 13,
        clusterRadius: 48,
        clusterProperties: {
          delayedCount: ["+", ["get", "isDelayed"]],
        },
      });

      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "projects",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": [
            "case",
            [">", ["get", "delayedCount"], 0],
            MIXPANEL_COLORS.accentOrange,
            MIXPANEL_COLORS.primary,
          ],
          "circle-radius": [
            "step",
            ["get", "point_count"],
            16,
            6,
            20,
            15,
            25,
          ],
          "circle-stroke-color": MIXPANEL_COLORS.primaryEggplant,
          "circle-stroke-width": 2,
          "circle-opacity": 0.9,
        },
      });

      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "projects",
        filter: ["has", "point_count"],
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-font": ["Noto Sans Bold"],
          "text-size": 12,
          "text-allow-overlap": true,
        },
        paint: {
          "text-color": "#ffffff",
        },
      });

      map.addLayer({
        id: "unclustered-points",
        type: "circle",
        source: "projects",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": ["get", "color"],
          "circle-radius": ["case", ["==", ["get", "id"], selectedId], 11, 7.5],
          "circle-stroke-color": [
            "case",
            ["==", ["get", "id"], selectedId],
            MIXPANEL_COLORS.primaryEggplant,
            "#ffffff",
          ],
          "circle-stroke-width": ["case", ["==", ["get", "id"], selectedId], 3, 1.5],
          "circle-opacity": 0.94,
        },
      });
    };

    map.on("style.load", installDataLayers);

    map.on("click", "clusters", async (e) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ["clusters"],
      });
      const feature = features[0];
      if (!feature || feature.geometry.type !== "Point") return;
      const clusterId = Number(feature.properties?.cluster_id);
      const source = map.getSource("projects") as maplibregl.GeoJSONSource | undefined;
      if (!source || Number.isNaN(clusterId)) return;

      const zoom = await source.getClusterExpansionZoom(clusterId);
      const [lng, lat] = feature.geometry.coordinates;
      if (typeof lng === "number" && typeof lat === "number") {
        map.easeTo({
          center: [lng, lat],
          zoom: Math.min(15, zoom + 0.5),
        });
      }
    });

    const selectByFeatureId = (featureId: string | undefined) => {
      if (!featureId) return;
      const match = projectsRef.current.find((p) => p.id === featureId);
      if (match) onSelectProjectRef.current(match);
    };

    map.on("click", "unclustered-points", (e) => {
      const feature = e.features?.[0];
      selectByFeatureId(String(feature?.properties?.id ?? ""));
    });

    map.on("click", "corridor-lines", (e) => {
      const feature = e.features?.[0];
      selectByFeatureId(String(feature?.properties?.id ?? ""));
    });

    map.on("mouseenter", "clusters", (e) => {
      map.getCanvas().style.cursor = "pointer";
      const feature = e.features?.[0];
      if (!feature || feature.geometry.type !== "Point") return;
      const [lng, lat] = feature.geometry.coordinates;
      const count = Number(feature.properties?.point_count ?? 0);
      const delayedCount = Number(feature.properties?.delayedCount ?? 0);
      if (typeof lng === "number" && typeof lat === "number") {
        hoverPopup
          .setLngLat([lng, lat])
          .setDOMContent(createClusterTooltipNode(count, delayedCount))
          .addTo(map);
      }
    });

    map.on("mouseleave", "clusters", () => {
      map.getCanvas().style.cursor = "";
      hoverPopup.remove();
    });

    map.on("mouseenter", "unclustered-points", (e) => {
      map.getCanvas().style.cursor = "pointer";
      const feature = e.features?.[0];
      if (!feature || feature.geometry.type !== "Point") return;
      const [lng, lat] = feature.geometry.coordinates;
      const props = feature.properties;
      if (typeof lng === "number" && typeof lat === "number" && props) {
        hoverPopup
          .setLngLat([lng, lat])
          .setDOMContent(
            createProjectTooltipNode({
              municipality: String(props.municipality ?? ""),
              tenderId: String(props.tenderId ?? ""),
              title: String(props.title ?? ""),
              costLabel: String(props.costLabel ?? ""),
              status: String(props.status ?? ""),
            })
          )
          .addTo(map);
      }
    });

    map.on("mouseleave", "unclustered-points", () => {
      map.getCanvas().style.cursor = "";
      hoverPopup.remove();
    });

    map.on("mouseenter", "corridor-lines", () => {
      map.getCanvas().style.cursor = "pointer";
    });

    map.on("mouseleave", "corridor-lines", () => {
      map.getCanvas().style.cursor = "";
    });

    return () => {
      hoverPopup.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync GeoJSON data when projects or color mode changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    const projectSource = map.getSource("projects") as
      | maplibregl.GeoJSONSource
      | undefined;
    if (projectSource) {
      projectSource.setData(buildProjectsGeoJson(projects, colorBy));
    }

    const corridorSource = map.getSource("corridors") as
      | maplibregl.GeoJSONSource
      | undefined;
    if (corridorSource) {
      corridorSource.setData(buildCorridorsGeoJson(projects, colorBy));
    }
  }, [projects, colorBy]);

  // Sync corridor visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded() || !map.getLayer("corridor-lines")) return;
    map.setLayoutProperty(
      "corridor-lines",
      "visibility",
      showCorridors ? "visible" : "none"
    );
  }, [showCorridors]);

  // Sync selected project highlight
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const selectedId = selectedProjectId ?? "";

    if (map.getLayer("unclustered-points")) {
      map.setPaintProperty("unclustered-points", "circle-radius", [
        "case",
        ["==", ["get", "id"], selectedId],
        11,
        7.5,
      ]);
      map.setPaintProperty("unclustered-points", "circle-stroke-color", [
        "case",
        ["==", ["get", "id"], selectedId],
        MIXPANEL_COLORS.primaryEggplant,
        "#ffffff",
      ]);
      map.setPaintProperty("unclustered-points", "circle-stroke-width", [
        "case",
        ["==", ["get", "id"], selectedId],
        3,
        1.5,
      ]);
    }

    if (map.getLayer("corridor-lines")) {
      map.setPaintProperty("corridor-lines", "line-width", [
        "case",
        ["==", ["get", "id"], selectedId],
        6,
        3.5,
      ]);
      map.setPaintProperty("corridor-lines", "line-opacity", [
        "case",
        ["==", ["get", "id"], selectedId],
        0.95,
        0.65,
      ]);
    }
  }, [selectedProjectId]);

  const handleBasemapChange = (next: BasemapStyleId) => {
    if (next === basemap) return;
    setBasemap(next);
    const map = mapRef.current;
    if (map) {
      map.setStyle(OPENFREEMAP_STYLES[next].url);
    }
  };

  return (
    <div className="relative h-[420px] sm:h-[500px] lg:h-[620px] w-full rounded-[16px] overflow-hidden border border-[#cacaca]">
      <div ref={containerRef} className="h-full w-full" />

      {/* OpenFreeMap Vector Style Switcher */}
      <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 rounded-[100px] border border-[#cacaca] bg-white/95 backdrop-blur-xs p-1 shadow-sm">
        {(Object.keys(OPENFREEMAP_STYLES) as BasemapStyleId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => handleBasemapChange(id)}
            className={`h-6 rounded-[100px] px-2.5 text-[11px] font-normal cursor-pointer transition-colors ${
              basemap === id
                ? "bg-[#15003f] text-white"
                : "text-[#1f2023] hover:bg-[#dad0ff]/35"
            }`}
          >
            {OPENFREEMAP_STYLES[id].label}
          </button>
        ))}
      </div>

      {mapError ? (
        <div className="absolute bottom-3 left-3 right-3 z-10 rounded-[12px] bg-[#661d2d] border border-[#ff8e75]/50 px-3.5 py-2 text-xs text-[#ffd7cf]">
          {mapError}
        </div>
      ) : null}
    </div>
  );
}

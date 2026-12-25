"use client";

import * as maplibregl from "maplibre-gl";

let workerConfigured = false;

export function ensureMapLibreWorker(): void {
  if (workerConfigured || typeof window === "undefined") return;
  maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
  workerConfigured = true;
}

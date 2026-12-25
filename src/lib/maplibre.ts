"use client";

import * as maplibregl from "maplibre-gl";
import { withBasePath } from "@/lib/base-path";

let workerConfigured = false;

export function ensureMapLibreWorker(): void {
  if (workerConfigured || typeof window === "undefined") return;
  maplibregl.setWorkerUrl(withBasePath("/maplibre/maplibre-gl-worker.mjs"));
  workerConfigured = true;
}

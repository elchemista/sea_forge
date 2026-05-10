import { invoke } from "@tauri-apps/api/core";
import type {
  GenerateHullResponseV1,
  HullParamsV1,
  HydrostaticsResponseV1,
} from "../types/boat";

export function generateHull(params: HullParamsV1) {
  return invoke<GenerateHullResponseV1>("generate_hull", {
    request: {
      apiVersion: "v1",
      params,
    },
  });
}

export function calculateHydrostatics(params: HullParamsV1) {
  return invoke<HydrostaticsResponseV1>("calculate_hydrostatics", {
    request: {
      apiVersion: "v1",
      params,
    },
  });
}

import type { HullParamsV1, HydroResultV1 } from "../types/boat";

export type EditorState = {
  params: HullParamsV1;
  hydro: HydroResultV1 | null;
  busy: boolean;
};

export const defaultHullParams: HullParamsV1 = {
  length: 8,
  beam: 2.4,
  draft: 0.7,
  height: 1.4,
  bowSharpness: 0.62,
  sternWidth: 1.35,
  roundness: 0.56,
  stations: 18,
  weightKg: 1650,
  waterDensity: 1025,
};

export function createEditorState(): EditorState {
  return {
    params: { ...defaultHullParams },
    hydro: null,
    busy: false,
  };
}

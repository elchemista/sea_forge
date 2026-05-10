export type ApiVersionV1 = "v1";

export type HullParamsV1 = {
  length: number;
  beam: number;
  draft: number;
  height: number;
  bowSharpness: number;
  sternWidth: number;
  roundness: number;
  stations: number;
  weightKg: number;
  waterDensity: number;
};

export type MeshDataV1 = {
  vertices: number[];
  indices: number[];
  normals?: number[];
};

export type HydroResultV1 = {
  submergedVolume: number;
  buoyancyForce: number;
  estimatedWaterline: number;
  centerOfBuoyancy: [number, number, number];
  status: "floats" | "sinks";
};

export type GenerateHullRequestV1 = {
  apiVersion: ApiVersionV1;
  params: HullParamsV1;
};

export type GenerateHullResponseV1 = {
  apiVersion: ApiVersionV1;
  mesh: MeshDataV1;
};

export type HydrostaticsRequestV1 = {
  apiVersion: ApiVersionV1;
  params: HullParamsV1;
};

export type HydrostaticsResponseV1 = {
  apiVersion: ApiVersionV1;
  result: HydroResultV1;
};

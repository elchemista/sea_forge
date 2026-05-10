use serde::{Deserialize, Serialize};

use crate::{geometry::generate_hull_mesh, hydro::calculate_hydrostatics};

pub const API_VERSION_V1: &str = "v1";

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GenerateHullRequestV1 {
    pub api_version: String,
    pub params: HullParamsV1,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GenerateHullResponseV1 {
    pub api_version: String,
    pub mesh: MeshDataV1,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HydrostaticsRequestV1 {
    pub api_version: String,
    pub params: HullParamsV1,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HydrostaticsResponseV1 {
    pub api_version: String,
    pub result: HydroResultV1,
}

#[derive(Clone, Copy, Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HullParamsV1 {
    pub length: f64,
    pub beam: f64,
    pub draft: f64,
    pub height: f64,
    pub bow_sharpness: f64,
    pub stern_width: f64,
    pub roundness: f64,
    pub stations: u32,
    pub weight_kg: f64,
    pub water_density: f64,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MeshDataV1 {
    pub vertices: Vec<f64>,
    pub indices: Vec<u32>,
    pub normals: Option<Vec<f64>>,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HydroResultV1 {
    pub submerged_volume: f64,
    pub buoyancy_force: f64,
    pub estimated_waterline: f64,
    pub center_of_buoyancy: [f64; 3],
    pub status: FloatStatusV1,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum FloatStatusV1 {
    Floats,
    Sinks,
}

pub fn generate_hull_v1(request: GenerateHullRequestV1) -> GenerateHullResponseV1 {
    GenerateHullResponseV1 {
        api_version: API_VERSION_V1.to_string(),
        mesh: generate_hull_mesh(request.params),
    }
}

pub fn calculate_hydrostatics_v1(request: HydrostaticsRequestV1) -> HydrostaticsResponseV1 {
    HydrostaticsResponseV1 {
        api_version: API_VERSION_V1.to_string(),
        result: calculate_hydrostatics(request.params),
    }
}

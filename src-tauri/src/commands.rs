use sea_forge_core::{
    calculate_hydrostatics_v1, generate_hull_v1, GenerateHullRequestV1, GenerateHullResponseV1,
    HydrostaticsRequestV1, HydrostaticsResponseV1,
};

#[tauri::command]
pub fn generate_hull(request: GenerateHullRequestV1) -> GenerateHullResponseV1 {
    generate_hull_v1(request)
}

#[tauri::command]
pub fn calculate_hydrostatics(request: HydrostaticsRequestV1) -> HydrostaticsResponseV1 {
    calculate_hydrostatics_v1(request)
}

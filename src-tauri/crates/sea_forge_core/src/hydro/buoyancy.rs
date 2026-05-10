use crate::api::v1::{FloatStatusV1, HullParamsV1, HydroResultV1};

const GRAVITY: f64 = 9.80665;

pub fn calculate_hydrostatics(params: HullParamsV1) -> HydroResultV1 {
    let length = params.length.max(0.1);
    let beam = params.beam.max(0.1);
    let height = params.height.max(0.1);
    let density = params.water_density.clamp(900.0, 1100.0);
    let block_coefficient = block_coefficient(params);
    let required_draft = params.weight_kg.max(0.0) / (density * length * beam * block_coefficient);
    let active_draft = required_draft.min(height);
    let submerged_volume = length * beam * active_draft * block_coefficient;
    let buoyancy_force = submerged_volume * density * GRAVITY;
    let status = if required_draft <= height {
        FloatStatusV1::Floats
    } else {
        FloatStatusV1::Sinks
    };

    HydroResultV1 {
        submerged_volume,
        buoyancy_force,
        estimated_waterline: active_draft,
        center_of_buoyancy: [0.0, -active_draft * 0.55, 0.0],
        status,
    }
}

fn block_coefficient(params: HullParamsV1) -> f64 {
    let stern_ratio = (params.stern_width / params.beam.max(0.1)).clamp(0.05, 1.0);
    (0.34 + params.roundness.clamp(0.0, 1.0) * 0.22 + stern_ratio * 0.1
        - params.bow_sharpness.clamp(0.0, 1.0) * 0.07)
        .clamp(0.25, 0.72)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn params(weight_kg: f64) -> HullParamsV1 {
        HullParamsV1 {
            length: 8.0,
            beam: 2.4,
            draft: 0.7,
            height: 1.4,
            bow_sharpness: 0.65,
            stern_width: 1.4,
            roundness: 0.55,
            stations: 16,
            weight_kg,
            water_density: 1025.0,
        }
    }

    #[test]
    fn hydrostatics_status_is_deterministic() {
        assert!(matches!(
            calculate_hydrostatics(params(800.0)).status,
            FloatStatusV1::Floats
        ));
        assert!(matches!(
            calculate_hydrostatics(params(60_000.0)).status,
            FloatStatusV1::Sinks
        ));
    }
}

use std::f64::consts::PI;

use crate::api::v1::{HullParamsV1, MeshDataV1};

const SECTION_POINTS: usize = 17;

pub fn generate_hull_mesh(params: HullParamsV1) -> MeshDataV1 {
    let params = sanitize_params(params);
    let station_count = params.stations as usize;
    let mut vertices = Vec::with_capacity(station_count * SECTION_POINTS * 3);

    for station_index in 0..station_count {
        let t = station_index as f64 / (station_count - 1) as f64;
        let x = -params.length * 0.5 + params.length * t;
        let half_beam = station_half_beam(params, t);
        let top_y = params.height - params.draft;

        for point_index in 0..SECTION_POINTS {
            let u = point_index as f64 / (SECTION_POINTS - 1) as f64;
            let theta = PI * u;
            let vertical_curve = theta.sin().powf(0.7 + (1.0 - params.roundness) * 0.8);
            let width_curve = theta.cos();
            let z = half_beam * width_curve;
            let y = top_y - params.height * vertical_curve;

            vertices.extend_from_slice(&[x, y, z]);
        }
    }

    let mut indices = Vec::new();
    for station_index in 0..station_count - 1 {
        for point_index in 0..SECTION_POINTS - 1 {
            let a = vertex_index(station_index, point_index);
            let b = vertex_index(station_index + 1, point_index);
            let c = vertex_index(station_index + 1, point_index + 1);
            let d = vertex_index(station_index, point_index + 1);

            indices.extend_from_slice(&[a, b, d, b, c, d]);
        }
    }

    let normals = compute_normals(&vertices, &indices);

    MeshDataV1 {
        vertices,
        indices,
        normals: Some(normals),
    }
}

fn sanitize_params(params: HullParamsV1) -> HullParamsV1 {
    HullParamsV1 {
        length: params.length.clamp(1.0, 120.0),
        beam: params.beam.clamp(0.2, 40.0),
        draft: params.draft.clamp(0.05, 20.0),
        height: params.height.clamp(0.1, 30.0),
        bow_sharpness: params.bow_sharpness.clamp(0.0, 1.0),
        stern_width: params.stern_width.clamp(0.05, params.beam.max(0.2)),
        roundness: params.roundness.clamp(0.0, 1.0),
        stations: params.stations.clamp(4, 96),
        weight_kg: params.weight_kg.max(0.0),
        water_density: params.water_density.clamp(900.0, 1100.0),
    }
}

fn station_half_beam(params: HullParamsV1, t: f64) -> f64 {
    let stern_ratio = (params.stern_width / params.beam).clamp(0.05, 1.0);
    let stern_ramp = if t < 0.2 {
        stern_ratio + (1.0 - stern_ratio) * (t / 0.2)
    } else {
        1.0
    };
    let bow_ramp = if t > 0.72 {
        ((1.0 - t) / 0.28)
            .clamp(0.0, 1.0)
            .powf(0.55 + params.bow_sharpness * 2.1)
    } else {
        1.0
    };
    let fullness = (PI * t)
        .sin()
        .abs()
        .powf(0.08 + (1.0 - params.roundness) * 0.18);

    params.beam * 0.5 * stern_ramp.min(bow_ramp).min(fullness.max(0.04))
}

fn vertex_index(station_index: usize, point_index: usize) -> u32 {
    (station_index * SECTION_POINTS + point_index) as u32
}

fn compute_normals(vertices: &[f64], indices: &[u32]) -> Vec<f64> {
    let mut normals = vec![0.0; vertices.len()];

    for face in indices.chunks_exact(3) {
        let a = face[0] as usize * 3;
        let b = face[1] as usize * 3;
        let c = face[2] as usize * 3;

        let ab = [
            vertices[b] - vertices[a],
            vertices[b + 1] - vertices[a + 1],
            vertices[b + 2] - vertices[a + 2],
        ];
        let ac = [
            vertices[c] - vertices[a],
            vertices[c + 1] - vertices[a + 1],
            vertices[c + 2] - vertices[a + 2],
        ];
        let face_normal = [
            ab[1] * ac[2] - ab[2] * ac[1],
            ab[2] * ac[0] - ab[0] * ac[2],
            ab[0] * ac[1] - ab[1] * ac[0],
        ];

        for vertex in [a, b, c] {
            normals[vertex] += face_normal[0];
            normals[vertex + 1] += face_normal[1];
            normals[vertex + 2] += face_normal[2];
        }
    }

    for normal in normals.chunks_exact_mut(3) {
        let length = (normal[0] * normal[0] + normal[1] * normal[1] + normal[2] * normal[2])
            .sqrt()
            .max(f64::EPSILON);
        normal[0] /= length;
        normal[1] /= length;
        normal[2] /= length;
    }

    normals
}

#[cfg(test)]
mod tests {
    use super::*;

    fn params(stations: u32) -> HullParamsV1 {
        HullParamsV1 {
            length: 8.0,
            beam: 2.4,
            draft: 0.7,
            height: 1.4,
            bow_sharpness: 0.65,
            stern_width: 1.4,
            roundness: 0.55,
            stations,
            weight_kg: 1600.0,
            water_density: 1025.0,
        }
    }

    #[test]
    fn hull_mesh_is_not_empty() {
        let mesh = generate_hull_mesh(params(12));

        assert!(!mesh.vertices.is_empty());
        assert!(!mesh.indices.is_empty());
        assert_eq!(mesh.vertices.len() % 3, 0);
        assert_eq!(mesh.indices.len() % 3, 0);
    }

    #[test]
    fn station_count_changes_mesh_density() {
        let coarse = generate_hull_mesh(params(8));
        let dense = generate_hull_mesh(params(24));

        assert!(dense.vertices.len() > coarse.vertices.len());
        assert!(dense.indices.len() > coarse.indices.len());
    }
}

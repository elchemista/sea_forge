import * as THREE from "three";
import type { MeshDataV1 } from "../types/boat";

export function createHullGeometry(mesh: MeshDataV1) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(mesh.vertices), 3),
  );
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(mesh.indices), 1));

  if (mesh.normals?.length === mesh.vertices.length) {
    geometry.setAttribute(
      "normal",
      new THREE.BufferAttribute(new Float32Array(mesh.normals), 3),
    );
  } else {
    geometry.computeVertexNormals();
  }

  geometry.computeBoundingSphere();
  return geometry;
}

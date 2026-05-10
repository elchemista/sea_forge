import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type * as THREE from "three";

export function createOrbitControls(
  camera: THREE.PerspectiveCamera,
  rendererElement: HTMLElement,
) {
  const controls = new OrbitControls(camera, rendererElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 0, 0);
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minDistance = 3;
  controls.maxDistance = 80;
  return controls;
}

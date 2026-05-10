import * as THREE from "three";

export function createCamera(container: HTMLElement) {
  const camera = new THREE.PerspectiveCamera(
    48,
    container.clientWidth / container.clientHeight,
    0.1,
    1000,
  );
  camera.position.set(8, 5, 9);
  return camera;
}

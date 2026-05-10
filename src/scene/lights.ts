import * as THREE from "three";

export function addLights(scene: THREE.Scene) {
  const ambient = new THREE.HemisphereLight(0xe9f6ff, 0x554f47, 1.1);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  const rim = new THREE.DirectionalLight(0x8bd8ff, 0.85);

  key.position.set(6, 9, 4);
  rim.position.set(-8, 5, -7);

  scene.add(ambient, key, rim);
}

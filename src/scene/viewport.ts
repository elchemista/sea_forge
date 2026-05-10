import * as THREE from "three";
import { createCamera } from "./camera";
import { createOrbitControls } from "./controls";
import { addLights } from "./lights";
import { createHullGeometry } from "./mesh";
import type { HullParamsV1, MeshDataV1 } from "../types/boat";

export class Viewport {
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true });
  private readonly controls;
  private hullMesh: THREE.Mesh | null = null;
  private waterline: THREE.LineSegments | null = null;
  private animationFrame = 0;

  constructor(private readonly container: HTMLElement) {
    this.camera = createCamera(container);
    this.controls = createOrbitControls(this.camera, this.renderer.domElement);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setClearColor(0x151817, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x151817);
    this.addWorld();
    addLights(this.scene);

    window.addEventListener("resize", this.resize);
    this.animate();
  }

  setHull(mesh: MeshDataV1) {
    const geometry = createHullGeometry(mesh);
    const material = new THREE.MeshStandardMaterial({
      color: 0xb98f5b,
      roughness: 0.46,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });

    if (this.hullMesh) {
      this.hullMesh.geometry.dispose();
      if (Array.isArray(this.hullMesh.material)) {
        this.hullMesh.material.forEach((item) => item.dispose());
      } else {
        this.hullMesh.material.dispose();
      }
      this.scene.remove(this.hullMesh);
    }

    this.hullMesh = new THREE.Mesh(geometry, material);
    this.hullMesh.castShadow = true;
    this.hullMesh.receiveShadow = true;
    this.scene.add(this.hullMesh);
  }

  setWaterline(params: HullParamsV1) {
    const halfLength = params.length * 0.5;
    const halfBeam = params.beam * 0.52;
    const y = 0.012;
    const vertices = new Float32Array([
      -halfLength,
      y,
      -halfBeam,
      halfLength,
      y,
      -halfBeam,
      halfLength,
      y,
      -halfBeam,
      halfLength,
      y,
      halfBeam,
      halfLength,
      y,
      halfBeam,
      -halfLength,
      y,
      halfBeam,
      -halfLength,
      y,
      halfBeam,
      -halfLength,
      y,
      -halfBeam,
    ]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));

    if (this.waterline) {
      this.waterline.geometry.dispose();
      this.scene.remove(this.waterline);
    }

    this.waterline = new THREE.LineSegments(
      geometry,
      new THREE.LineBasicMaterial({ color: 0xf3d77b }),
    );
    this.scene.add(this.waterline);
  }

  dispose() {
    cancelAnimationFrame(this.animationFrame);
    window.removeEventListener("resize", this.resize);
    this.renderer.dispose();
  }

  private addWorld() {
    const grid = new THREE.GridHelper(36, 36, 0x66736e, 0x2d3431);
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({
        color: 0x247f8a,
        transparent: true,
        opacity: 0.42,
        roughness: 0.28,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    );

    water.rotation.x = -Math.PI * 0.5;
    water.position.y = 0;
    grid.position.y = -0.002;

    this.scene.add(grid, water);
  }

  private readonly resize = () => {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private readonly animate = () => {
    this.animationFrame = requestAnimationFrame(this.animate);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };
}

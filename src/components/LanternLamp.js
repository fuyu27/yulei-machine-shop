import * as THREE from 'three';

// Arc floor lamp in the corner by Grocery Getter: a weighted base between the
// end of the shelf and the end of the left wall, a curved post that reaches
// out over the room, and a ribbed rice-paper pendant shade (IKEA REGOLIT
// style) hanging over the laptop. Decor only, not clickable; its warm light is
// what lights that part of the room.
const LAMP_BASE = [0.2, 0.1524, 2.68]; // room x, floor y, z (meters)
const REACH_TOWARD = [1.55, 1.55]; // room x, z the arm leans toward (center of the rug)
const REACH = 0.95; // horizontal reach of the arm
const ARM_TOP = 2.05; // height of the arm's tip above the base
const CORD = 0.4;
const SHADE_RADIUS = 0.21;
const LIGHT_INTENSITY = 3;

export default function addLanternLamp(scene) {
  const lamp = new THREE.Group();
  lamp.name = 'arc_lamp';
  lamp.position.set(...LAMP_BASE);
  // point the group's +x along the arm
  lamp.rotation.y = -Math.atan2(REACH_TOWARD[1] - LAMP_BASE[2], REACH_TOWARD[0] - LAMP_BASE[0]);

  const metal = new THREE.MeshStandardMaterial({ color: '#232323', roughness: 0.4, metalness: 0.7 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.025, 48), metal);
  base.position.y = 0.0125;
  lamp.add(base);

  // the arm: straight up, then sweeping out and slightly down at the tip
  const arm = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0, 0.02, 0),
    new THREE.Vector3(0, ARM_TOP * 0.8, 0),
    new THREE.Vector3(REACH * 0.25, ARM_TOP * 1.07, 0),
    new THREE.Vector3(REACH, ARM_TOP, 0),
  );
  lamp.add(new THREE.Mesh(new THREE.TubeGeometry(arm, 80, 0.011, 12, false), metal));
  const tipCap = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), metal);
  tipCap.position.set(REACH, ARM_TOP, 0);
  lamp.add(tipCap);

  // cord down to the shade
  const cordMat = new THREE.MeshStandardMaterial({ color: '#EDE7DA', roughness: 0.9 });
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, CORD, 8), cordMat);
  cord.position.set(REACH, ARM_TOP - CORD / 2, 0);
  lamp.add(cord);

  // ribbed rice-paper globe, lit from inside
  const shadeY = ARM_TOP - CORD - SHADE_RADIUS * 0.92;
  const paper = new THREE.MeshStandardMaterial({
    color: '#F3EDE1',
    emissive: '#FFD39A',
    emissiveIntensity: 0.55,
    roughness: 0.95,
    metalness: 0,
  });
  const shade = new THREE.Mesh(new THREE.SphereGeometry(SHADE_RADIUS, 48, 32), paper);
  shade.scale.y = 0.92;
  shade.position.set(REACH, shadeY, 0);
  lamp.add(shade);
  const rib = new THREE.MeshStandardMaterial({
    color: '#E4D8C4', emissive: '#FFD39A', emissiveIntensity: 0.3, roughness: 0.9,
  });
  for (let i = 1; i < 11; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 11;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(SHADE_RADIUS * Math.cos(a) * 1.003, 0.0016, 6, 64), rib);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(REACH, shadeY + SHADE_RADIUS * Math.sin(a) * 0.92, 0);
    lamp.add(ring);
  }
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.014, 24), metal);
  collar.position.set(REACH, shadeY + SHADE_RADIUS * 0.92, 0);
  lamp.add(collar);

  // warm light from the shade
  const light = new THREE.PointLight('#FFC98A', LIGHT_INTENSITY, 4, 2);
  light.position.set(REACH, shadeY, 0);
  lamp.add(light);

  scene.add(lamp);
  return lamp;
}

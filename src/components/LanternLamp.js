import * as THREE from 'three';

// Arc floor lamp in the corner by Grocery Getter: a weighted base between the
// end of the shelf and the end of the left wall, a curved post that reaches
// out over the room, and a crinkled paper pendant shade (IKEA KRUSNING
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

  // crinkled paper shade (IKEA KRUSNING style): a lumpy, squashed globe with
  // irregular horizontal pleats, lit from inside
  const shadeHalfHeight = SHADE_RADIUS * 0.72;
  const shadeY = ARM_TOP - CORD - shadeHalfHeight;
  const paper = new THREE.MeshStandardMaterial({
    color: '#F3EDE1',
    emissive: '#FFD39A',
    emissiveIntensity: 0.55,
    roughness: 0.95,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  const shape = new THREE.SphereGeometry(SHADE_RADIUS, 96, 64);
  const pos = shape.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const lat = Math.asin(THREE.MathUtils.clamp(v.y / SHADE_RADIUS, -1, 1)); // -pi/2..pi/2
    const lon = Math.atan2(v.z, v.x);
    // big soft lumps so the outline isn't a perfect circle
    const lumps = 0.07 * Math.sin(3 * lon + 0.6) * Math.cos(lat)
      + 0.05 * Math.sin(2 * lon - 1.3 + 2 * lat)
      + 0.04 * Math.cos(5 * lon + 3 * lat);
    // pleats: sharp folds running around the shade, wandering a little
    const fold = 1 - Math.abs(Math.sin(9 * lat + 0.35 * Math.sin(2 * lon) + 0.2 * Math.sin(5 * lon + 1)));
    const pleats = -0.05 * fold * fold * Math.cos(lat);
    const r = 1 + lumps + pleats;
    v.x *= r;
    v.z *= r;
    v.y *= 0.72 * (1 + 0.5 * lumps);
    // open at the top and bottom like a paper shade
    if (Math.abs(lat) > 1.3) {
      const t = (Math.abs(lat) - 1.3) / (Math.PI / 2 - 1.3);
      v.x *= 1 - 0.5 * t;
      v.z *= 1 - 0.5 * t;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  shape.computeVertexNormals();
  const shade = new THREE.Mesh(shape, paper);
  shade.position.set(REACH, shadeY, 0);
  shade.rotation.y = 0.8;
  lamp.add(shade);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.014, 24), metal);
  collar.position.set(REACH, shadeY + shadeHalfHeight, 0);
  lamp.add(collar);

  // warm light from the shade
  const light = new THREE.PointLight('#FFC98A', LIGHT_INTENSITY, 4, 2);
  light.position.set(REACH, shadeY, 0);
  lamp.add(light);

  scene.add(lamp);
  return lamp;
}

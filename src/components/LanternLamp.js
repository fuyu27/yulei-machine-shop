import * as THREE from 'three';

// Paper lantern floor lamp in the corner by Grocery Getter, between the end of
// the shelf and the end of the left wall. Decor only: soft warm glow, a faint
// light, not clickable.
const LAMP_BASE = [0.2, 0.1524, 2.68]; // room x, floor y, z (meters)
const POLE_HEIGHT = 1.1;
const GLOBE_RADIUS = 0.19;

export default function addLanternLamp(scene) {
  const lamp = new THREE.Group();
  lamp.name = 'lantern_lamp';
  lamp.position.set(...LAMP_BASE);

  const metal = new THREE.MeshStandardMaterial({ color: '#2B2B2B', roughness: 0.45, metalness: 0.6 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.014, 40), metal);
  base.position.y = 0.007;
  lamp.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, POLE_HEIGHT, 12), metal);
  pole.position.y = POLE_HEIGHT / 2;
  lamp.add(pole);

  // rice-paper globe, slightly squashed, lit from inside
  const globeY = POLE_HEIGHT + GLOBE_RADIUS * 0.85;
  const paper = new THREE.MeshStandardMaterial({
    color: '#F3EDE1',
    emissive: '#FFD9A3',
    emissiveIntensity: 0.28,
    roughness: 0.95,
    metalness: 0,
  });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_RADIUS, 48, 32), paper);
  globe.scale.y = 0.92;
  globe.position.y = globeY;
  lamp.add(globe);

  // wire ribs under the paper, the lantern's horizontal ridges
  const rib = new THREE.MeshStandardMaterial({
    color: '#E4D8C4', emissive: '#FFD9A3', emissiveIntensity: 0.12, roughness: 0.9,
  });
  for (let i = 1; i < 10; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 10;
    const r = GLOBE_RADIUS * Math.cos(a) * 1.003;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0016, 6, 64), rib);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = globeY + GLOBE_RADIUS * Math.sin(a) * 0.92;
    lamp.add(ring);
  }
  // small metal collars where the globe meets the pole and at its top
  [globeY - GLOBE_RADIUS * 0.92, globeY + GLOBE_RADIUS * 0.92].forEach((y) => {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 24), metal);
    collar.position.y = y;
    lamp.add(collar);
  });

  // faint warm light so the corner picks up a little glow
  const light = new THREE.PointLight('#FFD3A0', 0.6, 2.2, 2);
  light.position.y = globeY;
  lamp.add(light);

  scene.add(lamp);
  return lamp;
}

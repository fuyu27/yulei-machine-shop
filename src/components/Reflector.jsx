import * as THREE from 'three';

// Navy floor under the room. It fades out toward the edge so the blurred shop
// wallpaper (scene background) shows around and behind the room instead of being
// cut off by a hard horizon line.
function addReflector(scene) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, '#ffffff');
  g.addColorStop(1, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const planeMat = new THREE.MeshBasicMaterial({
    color: 0x233C67,
    transparent: true,
    alphaMap: new THREE.CanvasTexture(canvas),
    depthWrite: false,
  });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), planeMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.renderOrder = -1;
  scene.add(floor);
}

export default addReflector;

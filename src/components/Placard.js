import * as THREE from 'three';

// Small museum-style placard on a black stand: navy plate with a gold border
// and cream text. Faces +x, base at y = 0. `lines` is [title, subtitle].
export default function makePlacard([title, subtitle], width = 0.09) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1E2A3A';
  ctx.fillRect(0, 0, 512, 200);
  ctx.strokeStyle = '#C9A85A';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 180);
  ctx.fillStyle = '#F3E7C8';
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(title, 256, 86, 470);
  ctx.font = '32px Georgia, serif';
  ctx.fillText(subtitle, 256, 146, 470);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const height = width * (200 / 512);
  const black = new THREE.MeshStandardMaterial({ color: '#18181A', roughness: 0.6 });
  const placard = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.004, height, width),
    // BoxGeometry material order: +x (the face), -x, +y, -y, +z, -z
    [new THREE.MeshStandardMaterial({ map: texture, roughness: 0.4 }), black, black, black, black, black],
  );
  plate.position.y = height / 2 + 0.002;
  plate.rotation.z = 0.45; // leaning back on its stand
  placard.add(plate);
  placard.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.004, width + 0.002), black));
  return placard;
}

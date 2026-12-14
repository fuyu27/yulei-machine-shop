import * as THREE from 'three';
import { makeTextMesh, makeTitleMaterial, loadTitleFont, NARROW_TEXT_BOTTOM } from './TitleText';

// The main menu as 3D words in the room, matching the title: ABOUT ME,
// RESUME, PROJECTS, SKILLS. They stand in the plane of the left wall (x = 0,
// facing into the room), out past the front of the room near floor level, so
// they're clear of the room's contents. Each word is its own hotspot
// (ix_menu_*); ModelViewer runs its action on click (MENU_TEXT_ACTIONS).

export const MENU_TEXT_ACTIONS = {
  ix_menu_about: { label: 'ABOUT ME', panel: 'ix_yuleibot' },
  ix_menu_resume: { label: 'RESUME', panel: 'ix_resume' },
  ix_menu_projects: { label: 'PROJECTS', focusShelf: true },
  ix_menu_skills: { label: 'SKILLS', panel: 'ix_toolbench' },
};
export const MENU_TEXT_KEYS = Object.keys(MENU_TEXT_ACTIONS);

const SIZE = 0.17; // letter height, meters
const LINE_GAP = 0.12;
// Desktop: lines are right-aligned, ending toward the room just past the
// room's front edge (z = 2.921) with a gap, bottom near floor level. Phones:
// the view is too narrow for that, so the words sit just above the left wall,
// still in its plane, left-aligned with their left edges flush with the wall's
// front end (z = 2.921), level with the title on the back wall's plane.
// `edgeZ` is where the aligned edge of each line sits.
const ROOM_FRONT_Z = 2.921;
const isNarrow = () => window.innerWidth <= 768;
const PLACEMENT = () => (isNarrow()
  ? { edgeZ: ROOM_FRONT_Z, bottom: NARROW_TEXT_BOTTOM, align: 'left' }
  : { edgeZ: 3.4, bottom: 0.05, align: 'right' });

export default function addMenuText(scene, outlinedMeshes) {
  const font = loadTitleFont();
  const material = makeTitleMaterial();
  const { edgeZ, bottom, align } = PLACEMENT();

  const block = new THREE.Group();
  block.position.set(0.002, bottom, edgeZ);
  block.rotation.y = Math.PI / 2; // face +x, reading toward the back wall

  const groups = [];
  let baseline = 0;
  [...MENU_TEXT_KEYS].reverse().forEach((key) => {
    const word = new THREE.Group();
    word.name = key;
    const mesh = makeTextMesh(MENU_TEXT_ACTIONS[key].label, SIZE, font, material);
    const width = mesh.geometry.boundingBox.max.x - mesh.geometry.boundingBox.min.x;
    // local +x reads toward the back wall; left-aligned lines start at the
    // block origin, right-aligned ones end there
    const start = align === 'left' ? 0 : -width;
    mesh.position.x = start;
    word.add(mesh);
    word.position.y = baseline;
    block.add(word);
    groups.push({ word, width, start });
    baseline += SIZE + LINE_GAP;
  });
  scene.add(block);

  // Invisible box behind each word so the gaps between letters still count
  // as hovering/clicking it. Added only to the raycast list, not the outline.
  const hitMaterial = new THREE.MeshBasicMaterial();
  groups.forEach(({ word, width, start }) => {
    const hit = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, SIZE + LINE_GAP * 0.8, 0.06), hitMaterial);
    hit.visible = false;
    hit.position.set(start + width / 2, SIZE / 2, 0.03);
    hit.userData.interactiveName = word.name;
    block.add(hit);
    hit.updateMatrixWorld();
    outlinedMeshes.push(hit);
  });

  return groups.map(({ word }) => word);
}

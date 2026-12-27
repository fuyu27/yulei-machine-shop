export const SHELF_GROUP_KEY = 'ix_shelf';
export const SHELF_ITEM_KEYS = ['ix_mbot', 'ix_embedded', 'ix_FRC', 'ix_grocery_getter', 'ix_rombah', 'ix_carina_star'];
// Geiger Guzzler stands on the floor in front of the shelf: clickable on its
// own from the room, and one of the projects (glowing, clickable) once the
// shelf view is open.
export const SHELF_VIEW_KEYS = [...SHELF_ITEM_KEYS, 'ix_geiger_guzzler'];

// The shelf is a single unit until you've panned in on it: hovering/clicking
// any individual item on it before that resolves to the shelf as a whole.
// Once focused, only the shelf's items are interactive: the shelf's own mesh
// and every other hotspot in the room go inert (so they can't get in the way
// while picking a project; clicking them just exits the shelf view, like
// clicking empty space). Returns null when the raw hit has no interaction in
// the current phase.
export function resolveShelfInteraction(rawName, shelfFocused) {
  if (!rawName) return null;

  const isShelfItem = SHELF_ITEM_KEYS.includes(rawName);
  const isShelfGroup = rawName === SHELF_GROUP_KEY;

  if (shelfFocused) return SHELF_VIEW_KEYS.includes(rawName) ? rawName : null;
  if (isShelfItem || isShelfGroup) return SHELF_GROUP_KEY;
  return rawName;
}

// While the shelf view is open, raycast against the shelf items only, so
// nothing else in the room (the shelf frame included) can block them.
export function shelfItemMeshes(meshes) {
  return meshes.filter((m) => SHELF_VIEW_KEYS.includes(m.userData?.interactiveName || m.name));
}

import { SHELF_GROUP_KEY, SHELF_ITEM_KEYS, resolveShelfInteraction, shelfItemMeshes } from './shelfInteraction';

export function applyOutlineEffect(raycaster, outlinePairs, outlinePass, navigationMeshes, hoveredMesh, outlinedMeshes, defaultOutlines, shelfFocusedRef) {
  const targets = shelfFocusedRef?.current ? shelfItemMeshes(outlinedMeshes) : outlinedMeshes;
  const intersects = raycaster.current.intersectObjects(targets);

  if (intersects.length > 0) {
    const intersectedObject = intersects[0].object;

    if (hoveredMesh.current !== intersectedObject) {
      const rawName = intersectedObject.userData?.interactiveName || intersectedObject.name;
      const effectiveName = resolveShelfInteraction(rawName, shelfFocusedRef?.current);
      let groupMeshes = effectiveName ? navigationMeshes[effectiveName] : null;
      // The shelf highlights as one unit with all of its items, including
      // Grocery Getter on the floor beside it.
      if (effectiveName === SHELF_GROUP_KEY && groupMeshes) {
        groupMeshes = [...groupMeshes, ...SHELF_ITEM_KEYS.flatMap((key) => navigationMeshes[key] || [])];
      }

      if (groupMeshes && Array.isArray(groupMeshes)) {
        outlinePass.selectedObjects = groupMeshes;
      } else if (effectiveName) {
        outlinePass.selectedObjects = [intersectedObject];
      } else {
        outlinePass.selectedObjects = [];
      }

      hoveredMesh.current = intersectedObject;
    }
  } else {
    outlinePass.selectedObjects = [];
    hoveredMesh.current = null;
  }
}

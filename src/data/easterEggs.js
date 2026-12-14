import RECORDS from './nowPlaying';

// The easter egg key in the hamburger menu. Each egg is something hidden in
// the room that isn't in the menu. Until a visitor finds it, the key shows
// only the hint; once found (remembered in this browser), it shows the name
// and clicking it replays the egg.
//   key     the hotspot name that counts as finding it
//   name    shown once found
//   hint    shown until then
//   replay  what clicking a found egg in the key does
const openPanel = (key) => () => window.dispatchEvent(new CustomEvent('openInfoPanel', { detail: key }));

const EASTER_EGGS = [
  ...RECORDS.map((record) => ({
    key: record.key,
    name: `♪ ${record.title}`,
    hint: record.wall === 'left' ? 'Something spins on the left wall' : 'Something spins behind the plant',
    replay: () => window.dispatchEvent(new CustomEvent('playRecord', { detail: record.key })),
  })),
  { key: 'ix_magazines', name: 'With Friends Magazine', hint: 'Some reading left on the floor', replay: openPanel('ix_magazines') },
  { key: 'ix_current_read', name: 'Currently Reading', hint: 'Someone left a book on their seat', replay: openPanel('ix_current_read') },
  { key: 'ix_progress_plant', name: 'Budding Projects', hint: 'Something is photosynthesizing in there', replay: openPanel('ix_progress_plant') },
  { key: 'ix_frames', name: 'Photo Gallery', hint: 'The walls have memories', replay: openPanel('ix_frames') },
];

const STORAGE_KEY = 'easterEggsFound';

export function getFoundEggs() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

// Call when a visitor triggers an egg in the room.
export function markEggFound(key) {
  if (!EASTER_EGGS.some((egg) => egg.key === key)) return;
  const found = getFoundEggs();
  if (found.includes(key)) return;
  found.push(key);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(found)); } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent('easterEggFound', { detail: key }));
}

export default EASTER_EGGS;

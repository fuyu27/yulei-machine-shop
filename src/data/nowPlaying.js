// Records on the wall. The one marked playOnLoad starts as soon as the
// browser allows sound (right away, or on the visitor's first click or key
// press) and brings up the little music player next to the help button.
// Clicking a record plays it and brings the player back if it was closed.
//   key        hotspot name of the record in the room
//   wall/at    which wall and where: 'back' -> [x, y], 'left' -> [z, y] (meters)
//   previewSrc Apple's 30-second preview clip of the track, from the iTunes
//              lookup API (https://itunes.apple.com/lookup?id=<track id>)
//   startAt    second of the clip to start from (0-30)
//   link       where the song title in the player links to
const RECORDS = [
  {
    key: 'ix_record_puddles',
    title: 'Puddles (Zero 7 Remix)',
    artist: 'Not For Radio',
    playOnLoad: true,
    wall: 'back',
    at: [0.42, 1.66],
    labelColor: '#E4572E',
    previewSrc: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/a6/08/37/a60837db-c54d-21f3-8a35-04185fe08bf3/mzaf_2339290149451755966.plus.aac.p.m4a',
    startAt: 0,
    link: 'https://music.apple.com/us/album/puddles-zero-7-remix/1869474313?i=1869474314',
  },
  {
    key: 'ix_record_weird_fishes',
    title: 'Weird Fishes/Arpeggi',
    artist: 'Radiohead',
    wall: 'left',
    at: [0.5, 1.8], // a little higher and further along than the red one
    labelColor: '#3E7CB1',
    previewSrc: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3a/12/eb/3a12ebaf-89c1-1ac9-6821-3a1de510ef51/mzaf_14543910941982290973.plus.aac.p.m4a',
    startAt: 0,
    link: 'https://music.apple.com/us/album/weird-fishes-arpeggi/1109714933?i=1109715168',
  },
];

export const RECORD_KEYS = RECORDS.map((record) => record.key);
export default RECORDS;

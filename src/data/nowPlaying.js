// "Currently listening to": the record on the wall behind the plant and the
// little player under the help button. To change songs, update these fields.
// previewSrc is Apple's 30-second preview clip of the track (from the iTunes
// lookup API: https://itunes.apple.com/lookup?id=<track id>); the links open
// the full song.
const NOW_PLAYING = {
  title: 'Puddles',
  artist: 'Not For Radio',
  album: 'Melt',
  previewSrc: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/49/c4/03/49c40356-6038-5b6b-51ef-ea12926a2b9d/mzaf_5299564524181214975.plus.aac.p.m4a',
  links: [
    { label: 'Listen on Apple Music', href: 'https://music.apple.com/us/album/puddles/1842432948?i=1842432958' },
    { label: 'Find it on Spotify', href: 'https://open.spotify.com/search/Puddles%20Not%20For%20Radio' },
  ],
};

export default NOW_PLAYING;

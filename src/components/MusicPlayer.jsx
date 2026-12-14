import React, { useEffect, useRef, useState } from 'react';
import NOW_PLAYING from '../data/nowPlaying';
import './MusicPlayer.css';

// Little "mp3 player" next to the help button: a spinning record, the song,
// and play/pause. Plays the song's preview clip. The record puffs out a few
// music notes when the page first loads and whenever playback starts. Also
// listens for a 'toggleNowPlaying' window event (the wall record's panel).

// the player sits at the top of the screen, so the notes drift down and out
const NOTES = [
  { glyph: '♪', dx: '-30px', dy: '30px', rot: '-20deg', delay: 0 },
  { glyph: '♫', dx: '-8px', dy: '44px', rot: '12deg', delay: 0.15 },
  { glyph: '♪', dx: '-44px', dy: '12px', rot: '-30deg', delay: 0.3 },
  { glyph: '♬', dx: '-22px', dy: '54px', rot: '8deg', delay: 0.45 },
];

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [burst, setBurst] = useState(0); // bump to replay the notes

  useEffect(() => {
    const timer = setTimeout(() => setBurst((b) => b + 1), 700); // after the page settles
    return () => clearTimeout(timer);
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  };

  useEffect(() => {
    window.addEventListener('toggleNowPlaying', toggle);
    return () => window.removeEventListener('toggleNowPlaying', toggle);
  }, []);

  return (
    <div className={`music-player${playing ? ' is-playing' : ''}`}>
      <audio
        ref={audioRef}
        src={NOW_PLAYING.previewSrc}
        preload="none"
        onPlay={() => { setPlaying(true); setBurst((b) => b + 1); }}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setProgress(0); }}
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
      />
      <div className="music-record" aria-hidden="true">
        <div className="music-record-label" />
      </div>
      {burst > 0 && (
        <div className="music-notes" key={burst} aria-hidden="true">
          {NOTES.map((note, i) => (
            <span
              key={i}
              className="music-note"
              style={{ '--dx': note.dx, '--dy': note.dy, '--rot': note.rot, animationDelay: `${note.delay}s` }}
            >
              {note.glyph}
            </span>
          ))}
        </div>
      )}
      <div className="music-text">
        <span className="music-kicker">{playing ? 'Now playing' : 'Listening to'}</span>
        <span className="music-title">{NOW_PLAYING.title}</span>
        <span className="music-artist">{NOW_PLAYING.artist}</span>
      </div>
      <button
        className="music-toggle"
        onClick={toggle}
        aria-label={playing ? `Pause ${NOW_PLAYING.title}` : `Play ${NOW_PLAYING.title}`}
      >
        {playing ? (
          <svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
        ) : (
          <svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
        )}
      </button>
      <div className="music-progress" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}

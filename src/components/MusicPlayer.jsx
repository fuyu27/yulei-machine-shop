import React, { useEffect, useRef, useState } from 'react';
import RECORDS from '../data/nowPlaying';
import './MusicPlayer.css';

// "mp3 player" next to the help button. The record marked playOnLoad starts
// as soon as the browser allows sound: immediately if it lets the page
// autoplay, otherwise on the visitor's first click, tap or key press. Clicking
// a record on the wall (a 'playRecord' window event whose detail is the
// record's hotspot key) pops the player up and plays that song's preview
// clip. Spinning record, play/pause, a scrubber to pick the spot in
// the song, and a burst of music notes whenever playback starts. The x stops
// the music and tucks the player away again.

// the player sits at the top of the screen, so the notes drift down and out
const NOTES = [
  { glyph: '♪', dx: '-30px', dy: '30px', rot: '-20deg', delay: 0 },
  { glyph: '♫', dx: '-8px', dy: '44px', rot: '12deg', delay: 0.15 },
  { glyph: '♪', dx: '-44px', dy: '12px', rot: '-30deg', delay: 0.3 },
  { glyph: '♬', dx: '-22px', dy: '54px', rot: '8deg', delay: 0.45 },
];

const formatTime = (seconds) => {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const [record, setRecord] = useState(null); // null = hidden
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [burst, setBurst] = useState(0); // bump to replay the notes

  useEffect(() => {
    const onPlayRecord = (event) => {
      const next = RECORDS.find((r) => r.key === event.detail);
      const audio = audioRef.current;
      if (!next || !audio) return;
      if (audio.dataset.key !== next.key) {
        audio.dataset.key = next.key;
        audio.src = next.previewSrc;
        audio.dataset.startAt = next.startAt || 0;
        setTime(0);
      }
      setRecord(next);
      // still inside the click that picked the record, so the browser allows sound
      audio.play().catch(() => setPlaying(false));
    };
    window.addEventListener('playRecord', onPlayRecord);

    // Start the load-in song. Browsers only allow sound after the visitor has
    // interacted with the page, so if autoplay is refused, try again on the
    // first click, tap or key press.
    const first = RECORDS.find((r) => r.playOnLoad);
    const startEvents = ['pointerup', 'touchend', 'keydown'];
    const startOnInteraction = () => {
      startEvents.forEach((type) => window.removeEventListener(type, startOnInteraction, true));
      if (audioRef.current.paused && !audioRef.current.dataset.key) {
        window.dispatchEvent(new CustomEvent('playRecord', { detail: first.key }));
      }
    };
    if (first) {
      const audio = audioRef.current;
      audio.dataset.key = first.key;
      audio.dataset.startAt = first.startAt || 0;
      audio.src = first.previewSrc;
      audio.play()
        .then(() => setRecord(first))
        .catch(() => {
          delete audio.dataset.key; // not started; the first interaction starts it
          startEvents.forEach((type) => window.addEventListener(type, startOnInteraction, true));
        });
    }
    return () => {
      window.removeEventListener('playRecord', onPlayRecord);
      startEvents.forEach((type) => window.removeEventListener(type, startOnInteraction, true));
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  };

  const close = () => {
    audioRef.current.pause();
    setRecord(null);
  };

  const seek = (event) => {
    audioRef.current.currentTime = Number(event.target.value);
    setTime(Number(event.target.value));
  };

  return (
    <div className={`music-player${playing ? ' is-playing' : ''}${record ? ' is-open' : ''}`} aria-hidden={!record}>
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => { setPlaying(true); setBurst((b) => b + 1); }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(e) => {
          const audio = e.currentTarget;
          setDuration(audio.duration);
          // start from the record's chosen second
          if (Number(audio.dataset.startAt)) audio.currentTime = Number(audio.dataset.startAt);
        }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      />
      <div className="music-record" aria-hidden="true">
        <div className="music-record-label" style={record ? { color: record.labelColor } : undefined} />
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
        <span className="music-kicker">
          {playing ? 'Now playing' : 'Paused'} · {formatTime(time)}
        </span>
        <a className="music-title" href={record?.link} target="_blank" rel="noopener noreferrer" title={record?.title}>
          {record?.title}
        </a>
        <span className="music-artist">{record?.artist}</span>
      </div>
      <button
        className="music-toggle"
        onClick={toggle}
        aria-label={playing ? 'Pause' : 'Play'}
      >
        {playing ? (
          <svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
        ) : (
          <svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
        )}
      </button>
      <button className="music-close" onClick={close} aria-label="Stop and hide the player">×</button>
      <input
        className="music-seek"
        type="range"
        min="0"
        max={duration || 30}
        step="0.1"
        value={time}
        onChange={seek}
        aria-label="Song position"
        style={{ '--fill': `${(time / (duration || 30)) * 100}%` }}
      />
    </div>
  );
}

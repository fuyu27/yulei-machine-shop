import React, { useEffect, useRef, useState } from 'react';
import RECORDS from '../data/nowPlaying';
import './MusicPlayer.css';

// "mp3 player" next to the help button. The record marked playOnLoad starts
// as soon as the browser allows sound: immediately if it lets the page
// autoplay, otherwise on the visitor's first click, tap or key press. Clicking
// a record on the wall (a 'playRecord' window event whose detail is the
// record's hotspot key) stops whatever is playing, plays that record, and
// pops the player up if it was hidden. Each record has its own preloaded
// audio, so switching is instant. Spinning record, play/pause, a scrubber to
// pick the spot in the song, and a burst of music notes whenever playback
// starts. The x stops the music and tucks the player away.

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
  const audiosRef = useRef({}); // record key -> HTMLAudioElement
  const currentRef = useRef(null); // key of the record in the player
  const [record, setRecord] = useState(null); // null = hidden
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [burst, setBurst] = useState(0); // bump to replay the notes

  useEffect(() => {
    // one audio element per record; only the one in the player reports back
    RECORDS.forEach((r) => {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.src = r.previewSrc;
      const mine = () => currentRef.current === r.key;
      audio.addEventListener('play', () => { if (mine()) { setPlaying(true); setBurst((b) => b + 1); } });
      audio.addEventListener('pause', () => { if (mine()) setPlaying(false); });
      audio.addEventListener('ended', () => { if (mine()) setPlaying(false); });
      audio.addEventListener('timeupdate', () => { if (mine()) setTime(audio.currentTime); });
      audio.addEventListener('loadedmetadata', () => { if (mine()) setDuration(audio.duration); });
      audiosRef.current[r.key] = audio;
    });

    const play = (key) => {
      const next = RECORDS.find((r) => r.key === key);
      if (!next) return Promise.resolve();
      if (currentRef.current !== key) {
        // stop the other record right away, then start this one from its start point
        Object.entries(audiosRef.current).forEach(([k, a]) => { if (k !== key) a.pause(); });
        currentRef.current = key;
        const audio = audiosRef.current[key];
        audio.currentTime = next.startAt || 0;
        setTime(audio.currentTime);
        if (audio.duration) setDuration(audio.duration);
      }
      setRecord(next);
      return audiosRef.current[key].play();
    };

    // still inside the click that picked the record, so the browser allows sound
    const onPlayRecord = (event) => { play(event.detail).catch(() => setPlaying(false)); };
    window.addEventListener('playRecord', onPlayRecord);

    // Start the load-in song. Browsers only allow sound after the visitor has
    // interacted with the page, so if autoplay is refused, try again on the
    // first click, tap or key press.
    const first = RECORDS.find((r) => r.playOnLoad);
    const startEvents = ['pointerup', 'touchend', 'keydown'];
    const startOnInteraction = () => {
      startEvents.forEach((type) => window.removeEventListener(type, startOnInteraction, true));
      if (!currentRef.current) play(first.key).catch(() => {});
    };
    if (first) {
      play(first.key).catch(() => {
        currentRef.current = null;
        setRecord(null);
        startEvents.forEach((type) => window.addEventListener(type, startOnInteraction, true));
      });
    }

    const audios = audiosRef.current;
    return () => {
      window.removeEventListener('playRecord', onPlayRecord);
      startEvents.forEach((type) => window.removeEventListener(type, startOnInteraction, true));
      Object.values(audios).forEach((a) => { a.pause(); a.removeAttribute('src'); a.load(); });
      audiosRef.current = {};
      currentRef.current = null;
    };
  }, []);

  const current = () => audiosRef.current[currentRef.current];

  const toggle = () => {
    const audio = current();
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  };

  const close = () => {
    current()?.pause();
    setRecord(null);
  };

  const seek = (event) => {
    const audio = current();
    if (!audio) return;
    audio.currentTime = Number(event.target.value);
    setTime(Number(event.target.value));
  };

  return (
    <div className={`music-player${playing ? ' is-playing' : ''}${record ? ' is-open' : ''}`} aria-hidden={!record}>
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

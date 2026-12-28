import React, { useEffect } from 'react';
import './LoadingScreen.css';

// Yuleibot waves out of a circle while the room downloads, then the
// screen fades into the room as soon as it's ready. The pictures are rendered
// from the room's own model by tools/render_yuleibot.html.
// Yuleibot is layers of the same size (body, upper arm, waving forearm,
// head), so CSS can swing the arm at the elbow and tilt the head.
const LAYERS = '/images/loading';
const FADE_MS = 600; // matches .loading-screen's transition

// progress: 0-100, how much of the room has downloaded. ready: the room is
// built. onGone: called once the screen has faded away.
export default function LoadingScreen({ progress, ready, onGone }) {
  useEffect(() => {
    if (!ready) return undefined;
    const gone = setTimeout(onGone, FADE_MS + 50);
    return () => clearTimeout(gone);
  }, [ready]);

  // building the room takes a moment after the download, so hold short of 100
  const percent = ready ? 100 : Math.min(99, Math.round(progress));

  return (
    <div className={`loading-screen${ready ? ' is-fading' : ''}`}>
      <div className="loading-robot" aria-hidden="true">
        <div className="loading-ring" />
        <div className="loading-circle">
          <img src={`${LAYERS}/body.webp`} alt="" />
        </div>
        <img src={`${LAYERS}/upper_arm.webp`} alt="" />
        <img className="loading-arm" src={`${LAYERS}/arm.webp`} alt="" />
        <img className="loading-head" src={`${LAYERS}/head.webp`} alt="" />
      </div>

      <div className="loading-title">
        LOADING YULEI'S
        <br />
        MACHINE SHOP...
      </div>

      <div
        className="progress-bar"
        role="progressbar"
        aria-label="Loading the machine shop"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div className="progress-fill" style={{ transform: `scaleX(${percent / 100})` }} />
      </div>
    </div>
  );
}

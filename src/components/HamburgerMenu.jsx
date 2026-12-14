import React, { useEffect, useState } from 'react';
import { LABELS } from '../data/resumeContent';
import EASTER_EGGS, { getFoundEggs } from '../data/easterEggs';
import './HamburgerMenu.css';

// Order of items in the dropdown; keys must match ix_ hotspot names in resumeContent.js.
const MENU_ITEMS = [
  'ix_yuleibot',
  'ix_resume',
  'ix_mbot',
  'ix_embedded',
  'ix_FRC',
  'ix_grocery_getter',
  'ix_rombah',
  'ix_toolbench',
  'ix_progress_plant',
  'ix_frames',
  'ix_magazines',
  'ix_current_read',
];

export default function HamburgerMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [showEggs, setShowEggs] = useState(false);
  const [found, setFound] = useState(getFoundEggs);

  useEffect(() => {
    const onFound = () => setFound(getFoundEggs());
    window.addEventListener('easterEggFound', onFound);
    return () => window.removeEventListener('easterEggFound', onFound);
  }, []);

  const openPanel = (key) => {
    setIsOpen(false);
    window.dispatchEvent(new CustomEvent('openInfoPanel', { detail: key }));
  };

  return (
    <>
      <div className="hamburger-container">
        <input
          type="checkbox"
          id="checkbox"
          checked={isOpen}
          onChange={(e) => setIsOpen(e.target.checked)}
        />
        <label htmlFor="checkbox" className="toggle">
          <div className="bars" id="bar1"></div>
          <div className="bars" id="bar2"></div>
          <div className="bars" id="bar3"></div>
        </label>
      </div>

      {isOpen && (
        <>
          <div className="menu-backdrop" onClick={() => setIsOpen(false)} />
          <nav className="menu-dropdown">
            {MENU_ITEMS.map((key) => (
              <button key={key} className="menu-item" onClick={() => openPanel(key)}>
                {LABELS[key]}
              </button>
            ))}
            <div className="menu-divider" />
            {/* easter egg key: hints until found, then the name (click to replay) */}
            <button className="menu-item" onClick={() => setShowEggs((v) => !v)} aria-expanded={showEggs}>
              Easter Eggs <span className="menu-egg-count">{found.length}/{EASTER_EGGS.length} found</span>
            </button>
            {showEggs && (
              <ul className="menu-eggs">
                {EASTER_EGGS.map((egg) => {
                  const isFound = found.includes(egg.key);
                  return (
                    <li key={egg.key}>
                      {isFound ? (
                        <button
                          className="menu-egg is-found"
                          onClick={() => { setIsOpen(false); egg.replay(); }}
                        >
                          {egg.name}
                        </button>
                      ) : (
                        <span className="menu-egg">??? · {egg.hint}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="menu-divider" />
            <button
              className="menu-item"
              onClick={() => {
                setIsOpen(false);
                window.dispatchEvent(new CustomEvent('openContactForm'));
              }}
            >
              Send Me an Email
            </button>
          </nav>
        </>
      )}
    </>
  );
}

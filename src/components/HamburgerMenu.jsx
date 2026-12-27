import React, { useEffect, useState } from 'react';
import { LABELS } from '../data/resumeContent';
import EASTER_EGGS, { getFoundEggs } from '../data/easterEggs';
import './HamburgerMenu.css';

// Items in the dropdown, top to bottom; keys must match ix_ hotspot names in
// resumeContent.js. `children` are listed indented under their heading, and
// a heading with `focusShelf` pans the camera to the project shelf.
const WORK_ITEMS = [
  { key: 'ix_yuleibot' },
  { key: 'ix_resume' },
  { key: 'ix_toolbench' },
  {
    label: 'Projects',
    focusShelf: true,
    children: ['ix_geiger_guzzler', 'ix_carina_star', 'ix_grocery_getter', 'ix_mbot', 'ix_embedded', 'ix_FRC', 'ix_rombah'],
  },
];

// A few words after each project's name in the menu, so the dropdown says
// what each one is (and gives search engines something to read).
// Menu names that differ from the hover labels in resumeContent.js.
const MENU_NAMES = { ix_mbot: 'General SLAM & Perception' };

const DESCRIPTORS = {
  ix_geiger_guzzler: 'autonomous radiation-mapping UGV (ROS 2, Nav2, SLAM)',
  ix_mbot: 'SLAM, particle filter localization and A* planning on the MBot',
  ix_embedded: 'embedded firmware at Amazon Robotics and research',
  ix_FRC: 'FRC Team 3322 captain and design lead',
  ix_grocery_getter: 'grocery-fetching robot: intake, flywheel and CAD',
  ix_rombah: 'my first robot, a homemade Roomba',
  ix_carina_star: 'a handheld star that points back to your parked car',
};

// Everything else (records, magazine, book, plant, photos) is an easter egg:
// listed under Easter Eggs with only a hint until it's found in the room.

export default function HamburgerMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [showEggs, setShowEggs] = useState(true);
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
            {WORK_ITEMS.map((item) => (
              <React.Fragment key={item.key || item.label}>
                <button
                  className="menu-item"
                  onClick={() => {
                    if (item.focusShelf) {
                      setIsOpen(false);
                      window.dispatchEvent(new CustomEvent('focusShelf'));
                    } else {
                      openPanel(item.key);
                    }
                  }}
                >
                  {item.label || LABELS[item.key]}
                </button>
                {item.children && (
                  <div className="menu-sub">
                    {item.children.map((key) => (
                      <button key={key} className="menu-item menu-sub-item" onClick={() => openPanel(key)}>
                        {MENU_NAMES[key] || LABELS[key]}
                        {DESCRIPTORS[key] && <span className="menu-sub-desc"> — {DESCRIPTORS[key]}</span>}
                      </button>
                    ))}
                  </div>
                )}
              </React.Fragment>
            ))}
            <div className="menu-divider" />
            <div className="menu-section-label">Just for fun</div>
            {/* easter egg key: hints until found (click one to make that egg glow in
                the room), then the name (click to replay) */}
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
                        <button
                          className="menu-egg"
                          title="Show me where"
                          onClick={() => {
                            setIsOpen(false);
                            window.dispatchEvent(new CustomEvent('hintEasterEgg', { detail: egg.key }));
                          }}
                        >
                          ??? · {egg.hint}
                        </button>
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

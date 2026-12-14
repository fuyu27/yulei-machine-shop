import React, { forwardRef } from 'react';
import './TitleMenu.css';

// Small row of links under the 3D "YULEI'S MACHINE SHOP" title, for the
// professional stuff only. ModelViewer pins it to the title's lower-right
// corner on screen every frame (via the forwarded ref), so it follows the
// title when the room is rotated. Styled as pill buttons so it reads as
// clickable, unlike the title itself.
const ITEMS = [
  { label: 'About Me', open: () => window.dispatchEvent(new CustomEvent('openInfoPanel', { detail: 'ix_yuleibot' })) },
  { label: 'Resume', open: () => window.dispatchEvent(new CustomEvent('openInfoPanel', { detail: 'ix_resume' })) },
  { label: 'Projects', open: () => window.dispatchEvent(new CustomEvent('focusShelf')) },
  { label: 'Skills', open: () => window.dispatchEvent(new CustomEvent('openInfoPanel', { detail: 'ix_toolbench' })) },
];

const TitleMenu = forwardRef(function TitleMenu(props, ref) {
  return (
    <nav className="title-menu" ref={ref} aria-label="Portfolio sections">
      {ITEMS.map((item) => (
        <button key={item.label} className="title-menu-item" onClick={item.open}>
          {item.label}
        </button>
      ))}
    </nav>
  );
});

export default TitleMenu;

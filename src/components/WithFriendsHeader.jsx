// Branded header for the With Friends Magazine panel (ix_magazines), styled
// after the zine itself: hot-pink hand lettering on blue-lined notebook paper,
// with the apple-face sticker as the logo. Links out to the magazine's
// Instagram.
const PINK = '#E8559A';
const LINE_BLUE = '#A9C4E8';
const MARGIN_RED = '#F2A0A8';

// Traced from the zine's apple sticker: one open crayon-style stroke for the
// apple (gap at the upper right), a separate curl for the leaf, and the face:
// a dot eye, a sideways smile and a "<" wink. A thick white copy of the strokes
// underneath gives it the die-cut sticker edge.
const APPLE = 'M350 185C355 110 310 45 225 42C140 40 75 95 72 160C70 215 115 240 120 300C125 360 170 385 260 382C350 380 410 330 410 270C410 245 400 232 392 225';
const LEAF = 'M378 168C400 158 432 166 446 196';
const SMILE = 'M163 212C166 238 176 256 192 262';
const WINK = 'M268 284L242 296L266 308';

function AppleFace({ size = 72 }) {
  const strokes = (color, width) => (
    <g fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      <path d={APPLE} />
      <path d={LEAF} />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="30 0 450 430" aria-hidden="true">
      {/* sticker: white fill behind the apple, plus a wide white edge */}
      <path d={`${APPLE}Z`} fill="#fff" />
      <g style={{ filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.18))' }}>{strokes('#fff', 64)}</g>
      <path d={`${APPLE}Z`} fill="#fff" />
      {strokes(PINK, 11)}
      <circle cx="182" cy="138" r="10" fill={PINK} />
      <g fill="none" stroke={PINK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path d={SMILE} />
        <path d={WINK} />
      </g>
    </svg>
  );
}

function InstagramGlyph({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function WithFriendsHeader({ instagram }) {
  return (
    <div style={{
      position: 'relative',
      margin: '0.25rem 0 1.75rem',
      padding: '1.25rem 1.25rem 1.1rem 3rem',
      borderRadius: '6px',
      border: '1px solid #e3e8f2',
      background: `
        linear-gradient(to right, transparent 2rem, ${MARGIN_RED} 2rem, ${MARGIN_RED} calc(2rem + 2px), transparent calc(2rem + 2px)),
        repeating-linear-gradient(to bottom, #fff 0, #fff 25px, ${LINE_BLUE} 25px, ${LINE_BLUE} 26px)`,
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      flexWrap: 'wrap',
    }}>
      <AppleFace />
      <div style={{ flex: '1 1 180px', minWidth: 0 }}>
        <h2 style={{
          margin: 0,
          color: PINK,
          fontFamily: '"Brush Script MT", "Snell Roundhand", "Segoe Script", cursive',
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: '2.6rem',
          lineHeight: 1.05,
          textShadow: '2px 2px 0 #fff',
        }}>
          With Friends
        </h2>
        <div style={{
          color: PINK,
          fontFamily: 'Georgia, serif',
          fontStyle: 'italic',
          fontSize: '0.95rem',
          letterSpacing: '0.04em',
        }}>
          magazine · art! articles! nostalgia!
        </div>
      </div>
      {instagram && (
        <a
          href={instagram.href}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.45rem 0.9rem',
            borderRadius: '999px',
            border: `2px solid ${PINK}`,
            backgroundColor: '#fff',
            color: PINK,
            fontWeight: 700,
            fontSize: '0.9rem',
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          <InstagramGlyph />
          {instagram.handle}
        </a>
      )}
    </div>
  );
}

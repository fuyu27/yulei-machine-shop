import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CONTENT } from '../data/resumeContent';
import SkillGraph from './SkillGraph';
import WithFriendsHeader from './WithFriendsHeader';

export default function InfoPanel({ onClose, contentKey }) {
  const content = CONTENT[contentKey];
  // index into allPhotos of the photo open in the fullscreen viewer
  const [viewerIndex, setViewerIndex] = useState(null);
  const touchStart = useRef(null);

  // photos come either as one list or as named sections (photoGroups)
  const groups = !content ? [] : content.photoGroups
    || (content.photos && content.photos.length ? [{ name: 'Gallery', photos: content.photos }] : []);
  const allPhotos = groups.flatMap((group) => group.photos);
  const fullscreenImage = viewerIndex === null ? null : allPhotos[viewerIndex];

  const step = (delta) => setViewerIndex((i) => (i + delta + allPhotos.length) % allPhotos.length);

  useEffect(() => {
    if (viewerIndex === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Escape') setViewerIndex(null);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [viewerIndex, allPhotos.length]);

  if (!content) return null;


  // Special handling for resume display
  if (content.isResume) {
    return (
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 10000,
        }}
      >
        {/* Brown clipboard background */}
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          style={{
            position: 'relative',
            backgroundColor: '#6F4D38',
            borderRadius: '8px',
            padding: '2rem 1.5rem 1.5rem 1.5rem',
            maxWidth: '800px',
            width: '90%',
            maxHeight: '90vh',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4)',
          }}
        >
          {/* Metal clipboard clip at top */}
          <div style={{
            position: 'absolute',
            top: '-8px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100px',
            height: '28px',
            backgroundColor: '#8b8b8b',
            borderRadius: '8px',
            boxShadow: '0 4px 10px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
            border: '2px solid #6b6b6b',
            zIndex: 2,
          }} />

          {/* Close button — pinned to the clipboard, not the scrollable PDF frame below */}
          <div
            onClick={onClose}
            style={{
              position: 'absolute',
              right: '1.25rem',
              top: '0.75rem',
              zIndex: 3,
              color: '#233C67',
              fontSize: '0.8rem',
              fontWeight: '600',
              cursor: 'pointer',
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              padding: '0.35rem 0.75rem',
              borderRadius: '20px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            }}
          >
            ✕ close
          </div>

          {/* Inner white paper */}
          <div style={{
            backgroundColor: '#fffef8',
            borderRadius: '4px',
            padding: '2rem',
            height: '82vh',
            boxShadow: 'inset 0 0 10px rgba(0, 0, 0, 0.05)',
            border: '1px solid #e8e5d8',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
          }}
          >
            <h2 style={{
              color: '#1e293b', 
              fontSize: '2rem', 
              marginBottom: '1.5rem',
              fontWeight: '700',
              marginTop: '0.5rem'
            }}>
              {content.title}
            </h2>

            <div style={{
              display: 'flex',
              gap: '1rem',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
            }}>
              <a
                href={content.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#233C67',
                  color: 'white',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: 'none',
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#1a2d4d'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#233C67'}
              >
                📄 View Resume
              </a>
              <a
                href={content.resumePath}
                download
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#f87171',
                  color: 'white',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: 'none',
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#dc2626'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f87171'}
              >
                💾 Download PDF
              </a>
            </div>

            <div style={{
              flex: 1,
              backgroundColor: '#f8fafc',
              borderRadius: '8px',
              overflow: 'hidden',
              border: '2px solid #e2e8f0',
              minHeight: '500px',
            }}>
              <iframe
                src={content.resumePath}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                }}
                title="Resume PDF"
              />
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10000,
      }}
    >
      {/* Brown clipboard background */}
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        style={{
          position: 'relative',
          backgroundColor: '#6F4D38',
          borderRadius: '8px',
          padding: '2rem 1.5rem 1.5rem 1.5rem',
          maxWidth: content.skillGraph ? '1200px' : '700px',
          width: content.skillGraph ? '94%' : '90%',
          maxHeight: '90vh',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4)',
        }}
      >
        {/* Metal clipboard clip at top */}
        <div style={{
          position: 'absolute',
          top: '-8px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100px',
          height: '28px',
          backgroundColor: '#8b8b8b',
          borderRadius: '8px',
          boxShadow: '0 4px 10px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
          border: '2px solid #6b6b6b',
          zIndex: 2,
        }} />

        {/* Close button — pinned to the clipboard, not the scrollable paper below */}
        <div
          onClick={onClose}
          style={{
            position: 'absolute',
            right: '1.25rem',
            top: '0.75rem',
            zIndex: 3,
            color: '#233C67',
            fontSize: '0.8rem',
            fontWeight: '600',
            cursor: 'pointer',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            padding: '0.35rem 0.75rem',
            borderRadius: '20px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
          }}
        >
          ✕ close
        </div>

        {/* Inner white paper */}
        <div style={{
          backgroundColor: '#fffef8',
          borderRadius: '4px',
          // the skill graph needs the paper's full width on phones
          padding: content.skillGraph && window.innerWidth < 700 ? '1.25rem 0.9rem' : '2.5rem',
          maxHeight: '82vh',
          overflowY: 'auto',
          boxShadow: 'inset 0 0 10px rgba(0, 0, 0, 0.05)',
          border: '1px solid #e8e5d8',
          position: 'relative',
        }}
        >
        {/* a branded header stands in for the plain title (ix_magazines) */}
        {content.brand === 'withFriends' ? (
          <WithFriendsHeader instagram={content.instagram} />
        ) : (
        <h2 style={{
          color: '#1e293b',
          fontSize: '2rem',
          marginBottom: content.subtitle ? '0.35rem' : '1.5rem',
          fontWeight: '700',
          marginTop: '0.5rem'
        }}>
          {content.title}
        </h2>
        )}
        {/* optional smaller line under the title */}
        {content.subtitle && (
          <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: '500', margin: '0 0 1.5rem' }}>
            {content.subtitle}
          </p>
        )}

        {/* Skill graph drawn on the paper (ix_toolbench) */}
        {content.skillGraph && <SkillGraph />}
        
        {/* Headshot image */}
        {content.headshot && (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '1.5rem'
          }}>
            <img
              src={content.headshot}
              alt="Yulei holding a robot"
              style={{
                width: '260px',
                maxWidth: '100%',
                aspectRatio: '1 / 1',
                borderRadius: '10px',
                objectFit: 'cover',
                border: '4px solid #233C67',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              }}
            />
          </div>
        )}
        
        {content.sections.map((section, idx) => (
          <div key={idx} style={{ marginBottom: '1.5rem' }}>
            {section.heading && (
              <h3 style={{ 
                color: '#334155', 
                fontSize: '1.1rem', 
                marginBottom: '0.75rem',
                fontWeight: '600'
              }}>
                {section.heading}
              </h3>
            )}
            {section.intro && (
              <p style={{
                color: '#475569',
                lineHeight: '1.7',
                marginBottom: '1rem',
                fontWeight: '500',
                fontSize: '1rem'
              }}>
                {section.intro}
              </p>
            )}
            {/* teammates, each linked (e.g. to LinkedIn): "Built with A and B" */}
            {section.team && (
              <p style={{
                color: '#475569',
                lineHeight: '1.7',
                marginBottom: '1rem',
                fontWeight: '500',
                fontSize: '1rem'
              }}>
                Built with{' '}
                {section.team.map((person, i) => (
                  <React.Fragment key={person.name}>
                    {i > 0 && (i === section.team.length - 1 ? ' and ' : ', ')}
                    <a
                      href={person.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#233C67', fontWeight: 700 }}
                    >
                      {person.name}
                    </a>
                  </React.Fragment>
                ))}
                .
              </p>
            )}
            {section.bullets && (
              <ul style={{ 
                color: '#475569', 
                paddingLeft: '1.5rem',
                lineHeight: '1.7',
                listStyleType: 'disc'
              }}>
                {section.bullets.map((bullet, bulletIdx) => (
                  <li key={bulletIdx} style={{ 
                    marginBottom: '0.5rem',
                    fontWeight: '400'
                  }}>
                    {bullet}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        
        {/* Photo Gallery, one grid per section */}
        {groups.map((group, groupIdx) => {
          const offset = groups.slice(0, groupIdx).reduce((n, g) => n + g.photos.length, 0);
          return (
            <div key={group.name} style={{ marginTop: groupIdx === 0 ? '2rem' : '1.75rem', marginBottom: '1.5rem' }}>
              <h3 style={{
                color: '#334155',
                fontSize: '1.1rem',
                marginBottom: '1rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'baseline',
                gap: '0.5rem',
              }}>
                {group.name}
                {content.photoGroups && (
                  <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: '500' }}>
                    {group.photos.length}
                  </span>
                )}
              </h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                gap: '0.75rem'
              }}>
                {group.photos.map((photo, photoIdx) => (
                  <div
                    key={photoIdx}
                    onClick={() => setViewerIndex(offset + photoIdx)}
                    style={{
                      cursor: 'pointer',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        paddingBottom: '100%',
                        position: 'relative',
                        border: '2px solid #e2e8f0',
                        borderRadius: '8px 8px 0 0',
                        overflow: 'hidden',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.05)';
                        e.currentTarget.style.borderColor = '#233C67';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.borderColor = '#e2e8f0';
                      }}
                    >
                      <img
                        src={photo.src}
                        alt={photo.caption}
                        loading="lazy"
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                      {/* videos show their poster frame with a play badge */}
                      {photo.video && (
                        <div aria-hidden="true" style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          background: 'rgba(0, 0, 0, 0.55)',
                          color: 'white',
                          fontSize: '15px',
                          lineHeight: '36px',
                          textAlign: 'center',
                          paddingLeft: '3px',
                          boxSizing: 'border-box',
                        }}>▶</div>
                      )}
                    </div>
                    {photo.caption && (
                      <div style={{
                        padding: '0.4rem 0.5rem',
                        fontSize: '0.75rem',
                        color: '#64748b',
                        textAlign: 'center',
                        fontWeight: '500',
                        backgroundColor: '#f8fafc',
                        borderRadius: '0 0 8px 8px'
                      }}>
                        {photo.caption}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        
        {/* skip the whole row (and its divider line) when there are no chips */}
        {content.chips?.length > 0 && (
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '0.5rem',
            marginTop: '1.5rem',
            paddingTop: '1rem',
            borderTop: '2px solid #e2e8f0'
          }}>
            {content.chips.map((chip, chipIdx) => (
              <span 
                key={chipIdx}
                style={{
                  backgroundColor: '#233C67',
                  color: '#ffffff',
                  padding: '0.4rem 1rem',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: '500'
                }}
              >
                {chip}
              </span>
            ))}
          </div>
        )}
        </div>
      </motion.div>
      
      {/* Fullscreen viewer: arrows, arrow keys or swiping step through every photo */}
      {fullscreenImage && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setViewerIndex(null);
          }}
          onTouchStart={(e) => {
            touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            if (!touchStart.current) return;
            const dx = e.changedTouches[0].clientX - touchStart.current.x;
            const dy = e.changedTouches[0].clientY - touchStart.current.y;
            touchStart.current = null;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
              e.preventDefault(); // don't let the swipe also count as a tap that closes
              step(dx < 0 ? 1 : -1);
            }
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            cursor: 'pointer',
            padding: '2rem',
            touchAction: 'pan-y',
            userSelect: 'none',
          }}
        >
          {fullscreenImage.video ? (
            <video
              key={fullscreenImage.video}
              src={fullscreenImage.video}
              poster={fullscreenImage.src}
              controls
              autoPlay
              playsInline
              loop
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: '90%',
                maxHeight: '80%',
                borderRadius: '8px',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
                cursor: 'default',
              }}
            />
          ) : (
            <img
              key={fullscreenImage.src}
              src={fullscreenImage.src}
              alt={fullscreenImage.caption}
              draggable={false}
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: '90%',
                maxHeight: '80%',
                objectFit: 'contain',
                borderRadius: '8px',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
                cursor: 'default',
              }}
            />
          )}
          <div style={{
            marginTop: '1.5rem',
            color: 'white',
            fontSize: '1.2rem',
            fontWeight: '500',
            textAlign: 'center',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.5)'
          }}>
            {fullscreenImage.caption}
          </div>
          {allPhotos.length > 1 && (
            <>
              <div style={{ marginTop: '0.5rem', color: 'rgba(255,255,255,0.55)', fontSize: '0.85rem' }}>
                {viewerIndex + 1} / {allPhotos.length}
              </div>
              {[['‹', -1, { left: '1rem' }], ['›', 1, { right: '1rem' }]].map(([glyph, delta, side]) => (
                <button
                  key={glyph}
                  aria-label={delta < 0 ? 'Previous photo' : 'Next photo'}
                  onClick={(e) => {
                    e.stopPropagation();
                    step(delta);
                  }}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    ...side,
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    border: 'none',
                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                    color: 'white',
                    fontSize: '2rem',
                    lineHeight: '44px',
                    cursor: 'pointer',
                  }}
                >
                  {glyph}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

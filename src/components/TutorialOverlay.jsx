import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './TutorialOverlay.css';

// Touch-first devices (phones, tablets) get a short animated hint (one finger
// rotates, two fingers pan and zoom) instead of the mouse/trackpad cheat sheet.
const TOUCH_QUERY = '(hover: none) and (pointer: coarse)';

function useIsTouch() {
  const [isTouch, setIsTouch] = useState(() => window.matchMedia(TOUCH_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(TOUCH_QUERY);
    const onChange = (e) => setIsTouch(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isTouch;
}

const TutorialOverlay = ({ isVisible, onDismiss }) => {
  const isTouch = useIsTouch();
  const handleDismiss = () => {
    onDismiss();
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="tutorial-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={handleDismiss}
        >
          <motion.div
            className="tutorial-card"
            initial={{ scale: 0.9, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {isTouch ? (
              // Same card layout as the mouse/trackpad version: one section
              // per gesture, with a small animated phone drawing as the icon.
              <div className="tutorial-sections tutorial-touch">
                <div className="tutorial-section">
                  <div className="tutorial-header">
                    <svg className="touch-figure" width="48" height="48" viewBox="0 0 56 56" fill="none" aria-hidden="true">
                      <rect x="14" y="4" width="28" height="48" rx="5" stroke="#1f2937" strokeWidth="2" fill="#f8fafc"/>
                      <path d="M19 34a9 9 0 0 0 18 0" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 3"/>
                      <circle className="tip-rotate" cx="28" cy="43" r="3.5" fill="#9ca3af"/>
                    </svg>
                    <h3 className="tutorial-title">One finger</h3>
                  </div>
                  <div className="tutorial-body">
                    <div className="tutorial-item">
                      <span className="tutorial-label">Rotate:</span>
                      <span className="tutorial-value">Drag</span>
                    </div>
                    <div className="tutorial-item">
                      <span className="tutorial-label">Open:</span>
                      <span className="tutorial-value">Tap</span>
                    </div>
                  </div>
                </div>
                <div className="tutorial-section">
                  <div className="tutorial-header">
                    <svg className="touch-figure" width="48" height="48" viewBox="0 0 56 56" fill="none" aria-hidden="true">
                      <rect x="14" y="4" width="28" height="48" rx="5" stroke="#1f2937" strokeWidth="2" fill="#f8fafc"/>
                      <g className="tips-pan">
                        <circle className="tip-a" cx="24" cy="28" r="3" fill="#9ca3af"/>
                        <circle className="tip-b" cx="32" cy="28" r="3" fill="#9ca3af"/>
                      </g>
                    </svg>
                    <h3 className="tutorial-title">Two fingers</h3>
                  </div>
                  <div className="tutorial-body">
                    <div className="tutorial-item">
                      <span className="tutorial-label">Pan:</span>
                      <span className="tutorial-value">Drag</span>
                    </div>
                    <div className="tutorial-item">
                      <span className="tutorial-label">Zoom:</span>
                      <span className="tutorial-value">Pinch</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
            <div className="tutorial-sections">
              {/* Mouse Section */}
              <div className="tutorial-section">
                <div className="tutorial-header">
                  <div className="mouse-icon">
                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="14" y="8" width="20" height="32" rx="10" stroke="#1f2937" strokeWidth="2" fill="#f8fafc"/>
                      <line x1="24" y1="8" x2="24" y2="40" stroke="#e5e7eb" strokeWidth="2"/>
                      <circle cx="24" cy="18" r="3" fill="#9ca3af"/>
                      <path d="M24 18V24" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <h3 className="tutorial-title">Mouse</h3>
                </div>
                <div className="tutorial-body">
                  <div className="tutorial-item">
                    <span className="tutorial-label">Rotate:</span>
                    <span className="tutorial-value">Left-click + drag</span>
                  </div>
                  <div className="tutorial-item">
                    <span className="tutorial-label">Pan:</span>
                    <span className="tutorial-value">Right-click + drag</span>
                  </div>
                  <div className="tutorial-item">
                    <span className="tutorial-label">Zoom:</span>
                    <span className="tutorial-value">Scroll</span>
                  </div>
                </div>
              </div>

              {/* Trackpad Section */}
              <div className="tutorial-section">
                <div className="tutorial-header">
                  <div className="trackpad-icon">
                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="10" y="14" width="28" height="20" rx="2" stroke="#1f2937" strokeWidth="2" fill="#f8fafc"/>
                      <line x1="24" y1="14" x2="24" y2="34" stroke="#e5e7eb" strokeWidth="1.5"/>
                      <circle cx="18" cy="24" r="2" fill="#9ca3af"/>
                      <circle cx="30" cy="24" r="2" fill="#9ca3af"/>
                    </svg>
                  </div>
                  <h3 className="tutorial-title">Trackpad</h3>
                </div>
                <div className="tutorial-body">
                  <div className="tutorial-item">
                    <span className="tutorial-label">Rotate:</span>
                    <span className="tutorial-value">Hold + drag</span>
                  </div>
                  <div className="tutorial-item">
                    <span className="tutorial-label">Pan:</span>
                    <span className="tutorial-value">Two fingers + drag</span>
                  </div>
                  <div className="tutorial-item">
                    <span className="tutorial-label">Zoom:</span>
                    <span className="tutorial-value">Pinch or scroll</span>
                  </div>
                </div>
              </div>
            </div>
            )}
            <div className="tutorial-footer">
              {isTouch ? 'Tap anywhere to dismiss' : 'Click anywhere to dismiss'}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TutorialOverlay;

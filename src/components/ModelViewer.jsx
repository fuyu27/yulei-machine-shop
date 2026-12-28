import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { track } from '@vercel/analytics';
import InfoPanel from './InfoPanel';
import applyPostProcessing from './PostProcessing';
import setupScene from './SceneSetup';
import { applyOrbitControls } from './MouseControls';
import { applyOutlineEffect } from './OutlineEffect';
import LoadingScreen from './LoadingScreen';
import HoverLabel from './HoverLabel';
import HamburgerMenu from './HamburgerMenu';
import { MENU_TEXT_ACTIONS, MENU_TEXT_KEYS } from './MenuText';
import TutorialOverlay from './TutorialOverlay';
import ContactForm from './ContactForm';
import SocialButtons from './SocialButtons';
import MusicPlayer from './MusicPlayer';
import { RECORD_KEYS } from '../data/nowPlaying';
import { markEggFound, isEasterEgg, isEggFound } from '../data/easterEggs';
import LicenseBadge from './LicenseBadge';
import { LABELS } from '../data/resumeContent';
import { SHELF_GROUP_KEY, SHELF_ITEM_KEYS, SHELF_VIEW_KEYS, resolveShelfInteraction } from './shelfInteraction';
import { FEATURE_STRENGTH, REVEAL_STRENGTH } from './PostProcessing';

// hotspots the post-tutorial glow highlights (plus the shelf's items)
const EGG_HINT_SECONDS = 4;
const HOVER_STRENGTH = 4;
const EGG_HOVER_STRENGTH = 1.8;
const ROOM_FRONT_CORNER = 2.921; // x and z of the floor's front corner (meters)
const PROFESSIONAL_KEYS = ['ix_yuleibot', 'ix_resume', 'ix_shelf', 'ix_toolbench', 'ix_geiger_guzzler'];
// The featured project: a soft, slowly breathing gold glow instead of the
// white one, until the visitor first opens it (remembered across visits).
const FEATURED_KEY = 'ix_geiger_guzzler';
const FEATURED_SEEN = 'featuredProjectSeen';
const featuredSeen = () => { try { return localStorage.getItem(FEATURED_SEEN) === '1'; } catch { return false; } };

const CAMERA_PAN_DURATION = 900; // ms
// One-time glow on every clickable object after the first tutorial closes.
// It stays on until the next click or tap anywhere, then fades out quickly.
const REVEAL_FADE = 900; // ms
const REVEAL_HOLD = 1000; // ms the full glow lingers after the tutorial closes
// Extra yaw applied to the shelf-facing camera, rotating it toward its own
// right (positive angle around world Y rotates the view direction rightward).
// 0 = dead-on front view of the shelf.
const SHELF_VIEW_YAW_DEG = 0;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function startCameraTween(tweenRef, camera, controls, toPosition, toTarget, duration, onComplete) {
  tweenRef.current = {
    fromPos: camera.position.clone(),
    toPos: toPosition.clone(),
    fromTarget: controls.target.clone(),
    toTarget: toTarget.clone(),
    startTime: performance.now(),
    duration,
    onComplete,
  };
}

function stepCameraTween(tweenRef, camera, controls) {
  const tween = tweenRef.current;
  if (!tween) return;

  const t = Math.min((performance.now() - tween.startTime) / tween.duration, 1);
  const eased = easeInOutCubic(t);
  camera.position.lerpVectors(tween.fromPos, tween.toPos, eased);
  controls.target.lerpVectors(tween.fromTarget, tween.toTarget, eased);

  if (t >= 1) {
    tweenRef.current = null;
    controls.enabled = true;
    tween.onComplete && tween.onComplete();
  }
}

function computeGroupBounds(meshes) {
  if (!meshes || meshes.length === 0) return null;
  const box = new THREE.Box3();
  meshes.forEach((mesh) => box.expandByObject(mesh));
  return { center: box.getCenter(new THREE.Vector3()), size: box.getSize(new THREE.Vector3()) };
}

// Measured from the GLB: the shelf's bounding box is centered near
// (0.2, 0.55, 1.66), shallow along X and long along Z, backed against the
// room's low-X wall — so its front faces +X. If the model is re-exported
// with the shelf moved/rotated, remeasure and update this direction.
const SHELF_FRONT_DIRECTION = new THREE.Vector3(1, 0, 0);
// How far back from the shelf the camera stops, as a multiple of the shelf's
// largest dimension. Smaller = tighter zoom.
const SHELF_ZOOM_FACTOR = 1.2;
// On narrow screens, back off until the shelf's width fits with this much
// room to spare (1 = edge to edge).
const SHELF_WIDTH_MARGIN = 1.1;
// How far above the shelf's center the shelf-view camera sits, as a downward
// viewing angle (degrees). 0 = level with the shelf's center; higher looks
// down over anything on the floor in front of it.
const SHELF_VIEW_PITCH_DEG = 22;
// Shelf view camera raise and aim drop (meters), tilting the view down so the
// floor in front of the shelf (where Grocery Getter sits) is in frame.
const SHELF_VIEW_RAISE = 0.085;
const SHELF_VIEW_DROP = 0.135;

function getShelfFrontNormal() {
  return SHELF_FRONT_DIRECTION.clone()
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(SHELF_VIEW_YAW_DEG));
}

// Frames the whole shelf front-on, standing off far enough to fit its
// largest dimension in view with a little margin, and on narrow (portrait)
// screens far enough back that the shelf's full width fits across the screen.
function getShelfCameraTarget(shelfBounds, frontNormal, camera) {
  const { center, size } = shelfBounds;
  const direction = frontNormal || SHELF_FRONT_DIRECTION;

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  // shelf width = its extent across the view (perpendicular to the front normal)
  const width = Math.abs(direction.x) > Math.abs(direction.z) ? size.z : size.x;
  const depth = Math.abs(direction.x) > Math.abs(direction.z) ? size.x : size.z;
  const halfHFov = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect);
  const fitWidth = (width / 2) * SHELF_WIDTH_MARGIN / Math.tan(halfHFov) + depth / 2;
  const distance = Math.max(maxDim * SHELF_ZOOM_FACTOR, fitWidth);
  // Come in from above, looking down at the shelf at SHELF_VIEW_PITCH_DEG,
  // keeping the same distance from its center.
  const pitch = THREE.MathUtils.degToRad(SHELF_VIEW_PITCH_DEG);
  const offset = direction.clone().setY(0).normalize().multiplyScalar(Math.cos(pitch))
    .add(new THREE.Vector3(0, Math.sin(pitch), 0))
    .multiplyScalar(distance);
  const position = center.clone().add(offset);

  return { position, target: center.clone() };
}

function ModelViewer() {
  const mountRef = useRef(null);
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const hoveredMesh = useRef(null);
  const cameraTweenRef = useRef(null);
  const originalCameraStateRef = useRef(null);
  const returnCameraRef = useRef(() => {});
  // Shelf items are treated as one unit: the first click on any of them just
  // pans to a front-on view of the whole shelf. Once focused, a second click
  // on an item opens its panel directly.
  const shelfFocusedRef = useRef(false);
  // One-time reveal glow: 'pending' until the first tutorial closes, then
  // 'on' for REVEAL_HOLD, then fading from fadeStart down to the passive glow, then 'done'.
  const revealRef = useRef({ phase: 'pending', fadeStart: 0 });

  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [panelContent, setPanelContent] = useState('');
  // the "hover slowly" hint fades away once the visitor first clicks into the scene
  const [hintGone, setHintGone] = useState(false);
  const hintRef = useRef(null);
  // first time the shelf view opens, explain how to get back out
  const [shelfTip, setShelfTip] = useState(false);
  // mirrors shelfFocusedRef for rendering (the home button hides in the shelf view)
  const [inShelfView, setInShelfView] = useState(false);
  const [loading, setLoading] = useState(true); // until the loading screen has faded away
  const [loadProgress, setLoadProgress] = useState(0);
  const [roomReady, setRoomReady] = useState(false);
  const [hoverLabel, setHoverLabel] = useState(null);
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);
  const [isTutorialVisible, setIsTutorialVisible] = useState(true);

  useEffect(() => {
    raycaster.current.params.Mesh.threshold = 0.5;
    raycaster.current.params.Line.threshold = 0.5;
    raycaster.current.params.Points.threshold = 0.5;

    const { scene, camera, renderer, navigationMeshes, outlinedMeshes, defaultOutlines, outlinePairs } = setupScene(mountRef, {
      onProgress: (percent) => setLoadProgress((shown) => Math.max(shown, Math.round(percent))),
      onReady: () => setRoomReady(true),
    })
    const controls = applyOrbitControls(camera, renderer)
    // the starting view, for the home button
    const home = { position: camera.position.clone(), target: controls.target.clone() };
    // The one-time glow after the tutorial only picks out the professional
    // stuff (and the 3D menu words), not the easter eggs.
    const revealMeshes = [];
    let frame = 0;
    // the featured project's gold glow shows until it's first opened
    let showFeatured = !featuredSeen();
    const collectRevealMeshes = () => {
      revealMeshes.length = 0;
      [...MENU_TEXT_KEYS, ...PROFESSIONAL_KEYS, ...SHELF_ITEM_KEYS]
        .forEach((key) => revealMeshes.push(...(navigationMeshes[key] || [])));
    };
    const { outlinePass, passivePass, featurePass, invitePass, revealPass, composer } = applyPostProcessing(renderer, scene, camera, outlinedMeshes)

    returnCameraRef.current = () => {
      if (originalCameraStateRef.current && !cameraTweenRef.current) {
        controls.enabled = false;
        const origin = originalCameraStateRef.current;
        originalCameraStateRef.current = null;
        shelfFocusedRef.current = false;
      setInShelfView(false);
        setInShelfView(false);
        startCameraTween(cameraTweenRef, camera, controls, origin.position, origin.target, CAMERA_PAN_DURATION, () => {
          controls.enabled = true;
        });
      }
    };

    // Home button (a 'goHome' window event): glide back to the starting view
    // from wherever the visitor has orbited or zoomed to.
    const goHome = () => {
      if (cameraTweenRef.current) return;
      originalCameraStateRef.current = null;
      shelfFocusedRef.current = false;
      controls.enabled = false;
      startCameraTween(cameraTweenRef, camera, controls, home.position.clone(), home.target.clone(), CAMERA_PAN_DURATION, () => {
        controls.enabled = true;
      });
    };
    window.addEventListener('goHome', goHome);

    // Clicking an unfound easter egg's hint in the menu makes that egg pulse
    // in the room (a 'hintEasterEgg' window event with the egg's hotspot key).
    let eggHint = null;
    const onHintEgg = (event) => {
      const meshes = navigationMeshes[event.detail];
      if (!meshes?.length) return;
      if (shelfFocusedRef.current) returnCameraRef.current();
      eggHint = { meshes, start: performance.now() };
    };
    window.addEventListener('hintEasterEgg', onHintEgg);

    const hintAnchor = new THREE.Vector3();
    const animate = () => {
      requestAnimationFrame(animate);
      stepCameraTween(cameraTweenRef, camera, controls);
      controls.update();
      raycaster.current.setFromCamera(mouse.current, camera);
      applyOutlineEffect(raycaster, outlinePairs, outlinePass, navigationMeshes, hoveredMesh, outlinedMeshes, defaultOutlines, shelfFocusedRef);
      // easter eggs get a dimmer hover glow than the career stuff
      outlinePass.edgeStrength = isEasterEgg(hoveredMesh.current?.userData?.interactiveName) ? EGG_HOVER_STRENGTH : HOVER_STRENGTH;
      // Once zoomed in on the shelf, every item glows; the hovered one gets
      // the regular bright outline instead.
      invitePass.selectedObjects = shelfFocusedRef.current
        ? SHELF_VIEW_KEYS.flatMap((key) => navigationMeshes[key] || [])
            .filter((mesh) => !outlinePass.selectedObjects.includes(mesh))
        : [];
      // Passive glow on the professional stuff, except whatever is hovered
      // (that gets the bright hover outline instead). Models load in over
      // time, so the list is refreshed now and then.
      if (frame++ % 60 === 0) collectRevealMeshes();
      const featured = navigationMeshes[FEATURED_KEY] || [];
      const glowing = showFeatured && !shelfFocusedRef.current;
      // the featured project keeps the usual white glow too; the gold is extra
      passivePass.selectedObjects = revealMeshes.filter((mesh) => !outlinePass.selectedObjects.includes(mesh));
      featurePass.selectedObjects = glowing ? featured.filter((mesh) => !outlinePass.selectedObjects.includes(mesh)) : [];
      featurePass.edgeStrength = FEATURE_STRENGTH * (0.8 + 0.2 * Math.sin(performance.now() / 900));
      const reveal = revealRef.current;
      if (reveal.phase === 'on') {
        revealPass.selectedObjects = revealMeshes;
        revealPass.edgeStrength = REVEAL_STRENGTH;
        if (performance.now() - reveal.start > REVEAL_HOLD) {
          revealRef.current = { phase: 'fading', fadeStart: performance.now() };
        }
      } else if (reveal.phase === 'fading') {
        const fade = 1 - (performance.now() - reveal.fadeStart) / REVEAL_FADE;
        if (fade > 0) {
          revealPass.edgeStrength = REVEAL_STRENGTH * fade;
        } else {
          reveal.phase = 'done';
          revealPass.selectedObjects = [];
        }
      } else if (eggHint) {
        // an easter egg hint from the menu: pulse that egg's outline a few times
        const t = (performance.now() - eggHint.start) / 1000;
        if (t < EGG_HINT_SECONDS) {
          revealPass.selectedObjects = eggHint.meshes;
          revealPass.edgeStrength = REVEAL_STRENGTH * (0.55 + 0.45 * Math.sin(t * Math.PI * 2));
        } else {
          eggHint = null;
          revealPass.selectedObjects = [];
        }
      }
      // keep the first hint pinned under the room's front corner
      if (hintRef.current) {
        hintAnchor.set(ROOM_FRONT_CORNER, 0, ROOM_FRONT_CORNER).project(camera);
        hintRef.current.style.left = `${(hintAnchor.x + 1) / 2 * window.innerWidth}px`;
        hintRef.current.style.top = `${(1 - hintAnchor.y) / 2 * window.innerHeight + (window.innerWidth <= 768 ? 110 : 18)}px`;
      }
      composer.render();
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // On touch screens a tap leaves the "hover" stuck where the finger
    // lifted, so its label would hang around until the next tap: there,
    // each label fades out on its own after a couple of seconds.
    const TOUCH_LABEL_MS = 2200;
    let lastPointerType = 'mouse';
    let labelTimer = null;
    const showLabel = (label) => {
      clearTimeout(labelTimer);
      setHoverLabel(label);
      if (label && lastPointerType !== 'mouse') {
        labelTimer = setTimeout(() => setHoverLabel(null), TOUCH_LABEL_MS);
      }
    };

    const onMouseMove = (event) => {
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;

      if (hoveredMesh.current) {
        const rawName = hoveredMesh.current.userData?.interactiveName || hoveredMesh.current.name;
        const effectiveName = resolveShelfInteraction(rawName, shelfFocusedRef.current);
        if (effectiveName && LABELS[effectiveName]) {
          // easter eggs stay a mystery (a faint ???) until they've been found
          const hidden = isEasterEgg(effectiveName) && !isEggFound(effectiveName);
          showLabel({
            text: hidden ? '???' : LABELS[effectiveName],
            muted: hidden,
            x: event.clientX,
            y: event.clientY
          });
        } else {
          showLabel(null);
        }
      } else {
        showLabel(null);
      }
    };
    document.querySelector("canvas").addEventListener('mousemove', onMouseMove);

    // Distinguish real clicks from the click event fired at the end of an
    // orbit drag, so rotating the view while zoomed in doesn't exit the zoom.
    let pointerDownAt = null;
    const onPointerDown = (event) => {
      lastPointerType = event.pointerType || 'mouse';
      pointerDownAt = { x: event.clientX, y: event.clientY };
      setHintGone(true);
      setShelfTip(false);
    };
    document.querySelector("canvas").addEventListener('pointerdown', onPointerDown);

    // Single entry point for opening a hotspot, so the analytics event fires
    // whether the panel was opened from the 3D scene or the hamburger menu.
    const openPanel = (name, source) => {
      if (name === FEATURED_KEY && showFeatured) {
        showFeatured = false;
        try { localStorage.setItem(FEATURED_SEEN, '1'); } catch { /* private mode */ }
      }
      setPanelContent(name);
      setIsPanelOpen(true);
      track('hotspot_open', { hotspot: name, source });
    };

    // Pan to a front-on view of the project shelf (clicking the shelf, or
    // "Projects" in the menus via a 'focusShelf' window event).
    const focusShelf = () => {
      if (cameraTweenRef.current || shelfFocusedRef.current) return;
      const shelfBounds = computeGroupBounds(navigationMeshes[SHELF_GROUP_KEY]);
      if (!shelfBounds) return;
      // Slide the view sideways to center the shelf together with its
      // items, so Grocery Getter on the floor beside it stays in frame.
      // Distance and height still come from the shelf alone.
      const groupBounds = computeGroupBounds([
        ...navigationMeshes[SHELF_GROUP_KEY],
        ...SHELF_ITEM_KEYS.flatMap((key) => navigationMeshes[key] || []),
      ]);
      shelfBounds.center.z = groupBounds.center.z;

      if (!originalCameraStateRef.current) {
        originalCameraStateRef.current = {
          position: camera.position.clone(),
          target: controls.target.clone(),
        };
      }

      const frontNormal = getShelfFrontNormal();
      const { position, target } = getShelfCameraTarget(shelfBounds, frontNormal, camera);
      // Look a little further down so Grocery Getter on the floor is
      // fully in view, not cut off at the bottom of the screen.
      position.y += SHELF_VIEW_RAISE;
      target.y -= SHELF_VIEW_DROP;
      controls.enabled = false;
      startCameraTween(cameraTweenRef, camera, controls, position, target, CAMERA_PAN_DURATION, () => {
        controls.enabled = true;
        shelfFocusedRef.current = true;
        setInShelfView(true);
        let seen = false;
        try { seen = localStorage.getItem('shelfTipSeen') === '1'; } catch { /* private mode */ }
        if (!seen) {
          setShelfTip(true);
          try { localStorage.setItem('shelfTipSeen', '1'); } catch { /* private mode */ }
        }
      });
    };
    window.addEventListener('focusShelf', focusShelf);

    const onClick = (event) => {
      const wasDrag = pointerDownAt &&
        Math.hypot(event.clientX - pointerDownAt.x, event.clientY - pointerDownAt.y) > 5;
      pointerDownAt = null;
      if (wasDrag) return;

      if (!isPanelOpen && !cameraTweenRef.current) {
        const rawName = hoveredMesh.current
          ? (hoveredMesh.current.userData?.interactiveName || hoveredMesh.current.name)
          : null;
        const effectiveName = rawName ? resolveShelfInteraction(rawName, shelfFocusedRef.current) : null;

        if (!effectiveName) {
          // Clicked empty space or the inert shelf body — if zoomed in on the
          // shelf, that's the escape hatch: pan back out.
          if (shelfFocusedRef.current) returnCameraRef.current();
          return;
        }

        if (effectiveName === SHELF_GROUP_KEY) {
          focusShelf();
          return;
        }

        // The 3D menu words by the left wall.
        if (MENU_TEXT_ACTIONS[effectiveName]) {
          const action = MENU_TEXT_ACTIONS[effectiveName];
          if (action.focusShelf) focusShelf();
          else openPanel(action.panel, 'scene-menu');
          return;
        }

        // Records on the wall play in the music player instead of a panel.
        if (RECORD_KEYS.includes(effectiveName)) {
          window.dispatchEvent(new CustomEvent('playRecord', { detail: effectiveName }));
          markEggFound(effectiveName);
          track('record_play', { record: effectiveName });
          return;
        }

        if (LABELS[effectiveName]) {
          markEggFound(effectiveName);
          openPanel(effectiveName, 'scene');
        }
      }
    };
    document.querySelector("canvas").addEventListener('click', onClick);

    const handleOpenContactForm = () => {
      setIsContactFormOpen(true);
      track('contact_open');
    };
    window.addEventListener('openContactForm', handleOpenContactForm);

    const handleOpenInfoPanel = (event) => {
      openPanel(event.detail, 'menu');
    };
    window.addEventListener('openInfoPanel', handleOpenInfoPanel);

    return () => {
      clearTimeout(labelTimer);
      mountRef.current.removeChild(renderer.domElement);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('openContactForm', handleOpenContactForm);
      window.removeEventListener('openInfoPanel', handleOpenInfoPanel);
      window.removeEventListener('focusShelf', focusShelf);
      window.removeEventListener('hintEasterEgg', onHintEgg);
      window.removeEventListener('goHome', goHome);
      scene.userData.disposeBackground?.();
    };
  }, []);

  return (
    <>
      {loading && <LoadingScreen progress={loadProgress} ready={roomReady} onGone={() => setLoading(false)} />}
      {/* Menu button: only out in the scene, hidden while a panel, the contact
          form or the shelf view is open (same as the home button). */}
      {!loading && !isPanelOpen && !isContactFormOpen && !inShelfView && <HamburgerMenu />}
      {shelfTip && (
        <div className="shelf-tip" role="status">
          Click anywhere (but on a glowing project) to exit!
        </div>
      )}
      {/* First hint, pinned just below the front corner of the room; fades
          away on the first click into the scene. */}
      {!loading && (
        <div
          ref={hintRef}
          className={`scene-hint${hintGone ? ' is-gone' : ''}`}
          aria-hidden={hintGone}
        >
          {window.matchMedia('(hover: none)').matches
            ? 'Tap around to find interactive elements!'
            : 'Hover slowly to find interactive elements!'}
        </div>
      )}
      {isPanelOpen && (
        <InfoPanel
          onClose={() => {
            // Leave the camera where it is: if the panel came from a shelf
            // item, stay in the shelf view so another item can be opened
            // directly. Clicking empty space there is what exits the shelf.
            setIsPanelOpen(false);
          }}
          contentKey={panelContent}
        />
      )}
      {isContactFormOpen && <ContactForm onClose={() => setIsContactFormOpen(false)} />}
      {hoverLabel && <HoverLabel text={hoverLabel.text} muted={hoverLabel.muted} x={hoverLabel.x} y={hoverLabel.y} />}
      {!loading && <SocialButtons />}
      {!loading && <MusicPlayer />}
      {!loading && <LicenseBadge />}
      {!loading && <TutorialOverlay isVisible={isTutorialVisible} onDismiss={() => {
        setIsTutorialVisible(false);
        if (revealRef.current.phase === 'pending') {
          revealRef.current = { phase: 'on', start: performance.now() };
        }
      }} />}

      {/* Home button: back to the starting view. Pinned bottom-left while
          exploring; hidden while a panel or the shelf view is open. */}
      {!loading && !isPanelOpen && !isContactFormOpen && !inShelfView && (
        <button
          className="faq-button home-button"
          onClick={() => window.dispatchEvent(new CustomEvent('goHome'))}
          aria-label="Auto home: back to the starting view"
        >
          <span className="tooltip">Auto home</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3.2 2.6 11.1a1 1 0 0 0 1.3 1.5l.6-.5V20a1 1 0 0 0 1 1h4.5v-5.5h4V21h4.5a1 1 0 0 0 1-1v-7.9l.6.5a1 1 0 0 0 1.3-1.5L12 3.2z" />
          </svg>
        </button>
      )}

      {/* Help Button */}
      {!loading && !isTutorialVisible && (
        <button
          className="faq-button"
          onClick={() => setIsTutorialVisible(true)}
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 999
          }}
        >
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/>
          </svg>
          <span className="tooltip">Help</span>
        </button>
      )}

      <div ref={mountRef} style={{ width: '100%', height: '100%' }}></div>
    </>
  );
}

export default ModelViewer;

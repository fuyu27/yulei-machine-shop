import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader';
import { LABELS } from '../data/resumeContent';
import addTitleText from './TitleText';

// Opacity of the navy wash over the background wallpaper (0 = raw photo, 1 = solid navy).
const BACKGROUND_TINT = 0.55;

// Grocery Getter placement in room coordinates (meters): on the floor
// (y = 0.153) to the left of the laptop, by the end of the shelf, scaled up so
// it stands out. It's grouped with the shelf items (see shelfInteraction.js).
// Yaw turns its front (+Z in the model) toward the default camera.
const GROCERY_GETTER_POSITION = [0.7, 0.153, 2.45];
const GROCERY_GETTER_YAW = Math.PI / 4;
const GROCERY_GETTER_SCALE = 1.6;

// Registers every innermost ix_ node under root as a hotspot: its meshes get
// userData.interactiveName so raycast hits resolve to the hotspot.
function registerInteractive(root, outlinedMeshes, navigationMeshes, outlinePairs) {
  const interactiveGroups = {};
  root.traverse((child) => {
    // The GLB wraps each hotspot in a duplicate group (e.g. ix_mbot:1 -> ix_mbot);
    // only register the innermost ix_ group so meshes aren't collected twice.
    const hasIxChild = child.children && child.children.some((c) => c.name && c.name.startsWith('ix_'));
    if (child.name && child.name.startsWith('ix_') && !hasIxChild) {
      interactiveGroups[child.name] = child;
      const groupMeshes = [];
      child.traverse((descendant) => {
        if (descendant.isMesh) {
          descendant.userData.interactiveName = child.name;
          outlinedMeshes.push(descendant);
          groupMeshes.push(descendant);
        }
      });
      navigationMeshes[child.name] = groupMeshes;
      outlinePairs[child.name] = groupMeshes;
      console.log(`✓ Interactive object: ${child.name} -> ${LABELS[child.name] || 'No label'} (${groupMeshes.length} meshes)`);
    }
  });
  return interactiveGroups;
}

function setupScene(mountRef, setLoading) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
  
  if (window.innerWidth <= 768) {
    camera.position.set(7, 3.9, 7);
  } else {
    camera.position.set(5.5, 3.7, 5.5);
  }
  // Orient toward the room now (OrbitControls will keep this target) so the
  // title text can be billboarded against the actual initial view.
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  mountRef.current.appendChild(renderer.domElement);

  const outlinedMeshes = [];
  const defaultOutlines = [];
  const navigationMeshes = {};
  const outlinePairs = {};
  // Navy shows until the blurred shop wallpaper loads, then the wallpaper becomes the
  // background, cropped like CSS background-size: cover so it never stretches.
  const backgroundColor = new THREE.Color(0x233C67);
  scene.background = backgroundColor;
  new THREE.ImageLoader().load('/images/background/blurred_shop.png', (image) => {
    // Lay a navy wash over the wallpaper so it reads as one tone with the floor.
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    ctx.globalAlpha = BACKGROUND_TINT;
    ctx.fillStyle = '#233C67';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const fitCover = () => {
      const imageAspect = texture.image.width / texture.image.height;
      const screenAspect = window.innerWidth / window.innerHeight;
      if (screenAspect > imageAspect) {
        texture.repeat.set(1, imageAspect / screenAspect);
        texture.offset.set(0, (1 - texture.repeat.y) / 2);
      } else {
        texture.repeat.set(screenAspect / imageAspect, 1);
        texture.offset.set((1 - texture.repeat.x) / 2, 0);
      }
    };
    fitCover();
    window.addEventListener('resize', fitCover);
    scene.userData.disposeBackground = () => window.removeEventListener('resize', fitCover);
    scene.background = texture;
  });

  const rgbeLoader = new RGBELoader();
  rgbeLoader.load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr', (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = texture;
  });

  // Setup DRACO loader for compressed GLB files
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
  
  const loader = new GLTFLoader();
  loader.setDRACOLoader(dracoLoader);
  // Load optimized GLB model
  console.log('Starting to load GLB model...');
  loader.load(
    // Simplified + Draco build (6.6MB / 1.3M tris vs the source's 27MB / 7.1M);
    // regenerate from the source GLB with scripts in the repo history if the
    // model changes: gltf-transform optimize --join false --flatten false --instance false
    '/models/yulei_machine_shop_optimized.glb',
    (gltf) => {
      console.log('GLB model loaded successfully!', gltf);
      scene.add(gltf.scene);
      gltf.scene.scale.set(1, 1, 1);
      gltf.scene.position.set(0, 0, 0);

      const interactiveGroups = registerInteractive(gltf.scene, outlinedMeshes, navigationMeshes, outlinePairs);

    console.log('Total interactive groups:', Object.keys(interactiveGroups).length);
    console.log('Total interactive meshes:', outlinedMeshes.length);
    setLoading(false);
  },
  (progress) => {
    console.log('Loading progress:', (progress.loaded / progress.total * 100).toFixed(2) + '%');
  },
  (error) => {
    console.error('Error loading GLB model:', error);
    setLoading(false);
  });

  // Grocery Getter: separate GLB built from the Fusion FBX export: stood
  // upright, origin at bottom center, front (intake) facing +Z, simplified to
  // ~63k tris and Draco compressed. Modeled at real CAD scale in meters.
  loader.load('/models/grocery_getter.glb', (gltf) => {
    const robot = new THREE.Group();
    robot.name = 'ix_grocery_getter';
    robot.add(gltf.scene);
    robot.position.set(...GROCERY_GETTER_POSITION);
    robot.rotation.y = GROCERY_GETTER_YAW;
    robot.scale.setScalar(GROCERY_GETTER_SCALE);
    scene.add(robot);
    registerInteractive(robot, outlinedMeshes, navigationMeshes, outlinePairs);
  }, undefined, (error) => console.error('Error loading Grocery Getter:', error));

  addTitleText(scene, camera);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.25);
  directionalLight.position.set(5, 10, 5);
  scene.add(directionalLight);

  const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.3);
  directionalLight2.position.set(-5, 8, -5);
  scene.add(directionalLight2);

  return { scene, camera, renderer, navigationMeshes, outlinedMeshes, outlinePairs, defaultOutlines };
}

export default setupScene;

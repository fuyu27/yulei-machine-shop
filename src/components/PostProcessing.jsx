import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass';
import { GammaCorrectionShader } from 'three/examples/jsm/shaders/GammaCorrectionShader';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass';

export const REVEAL_STRENGTH = 4;
export const PASSIVE_STRENGTH = 1.4;
export const FEATURE_STRENGTH = 1.9;

function applyPostProcessing(renderer, scene, camera, outlinedMeshes) {
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  // Always-on faint, tight glow on everything clickable that isn't an easter
  // egg, so it reads as clickable without being distracting. Static, no pulse.
  const passivePass = new OutlinePass(
    new THREE.Vector2(window.innerWidth, window.innerHeight), scene, camera);
  passivePass.selectedObjects = [];
  passivePass.edgeStrength = PASSIVE_STRENGTH;
  passivePass.edgeGlow = 0.9; // soft falloff instead of a hard white line
  passivePass.edgeThickness = 1.6;
  passivePass.visibleEdgeColor.set('#ffffff');
  passivePass.hiddenEdgeColor.set('#000000'); // no glow through walls
  composer.addPass(passivePass);

  // Soft gold glow on the featured project (Geiger Guzzler) until it's first
  // opened, so it's the first thing people click. ModelViewer breathes it.
  const featurePass = new OutlinePass(
    new THREE.Vector2(window.innerWidth, window.innerHeight), scene, camera);
  featurePass.selectedObjects = [];
  featurePass.edgeStrength = FEATURE_STRENGTH;
  featurePass.edgeGlow = 1;
  featurePass.edgeThickness = 2.2;
  featurePass.visibleEdgeColor.set('#E8C872'); // soft warm gold
  featurePass.hiddenEdgeColor.set('#000000');
  composer.addPass(featurePass);

  // Steady glow on every shelf item while the camera is zoomed in on the
  // shelf, so it's obvious they can be clicked. Drawn under the hover outline.
  const invitePass = new OutlinePass(
    new THREE.Vector2(window.innerWidth, window.innerHeight), scene, camera);
  invitePass.selectedObjects = [];
  invitePass.edgeStrength = 3;
  invitePass.edgeGlow = 1.5;
  invitePass.edgeThickness = 4;
  invitePass.visibleEdgeColor.set('#ffffff');
  invitePass.hiddenEdgeColor.set('#ffffff');
  composer.addPass(invitePass);

  // One-time reveal: every clickable object glows strongly, with a wide aura,
  // right after the first tutorial is dismissed.
  const revealPass = new OutlinePass(
    new THREE.Vector2(window.innerWidth, window.innerHeight), scene, camera);
  revealPass.selectedObjects = [];
  revealPass.edgeStrength = REVEAL_STRENGTH;
  revealPass.edgeGlow = 1.5;
  revealPass.edgeThickness = 3.5;
  revealPass.visibleEdgeColor.set('#ffffff');
  revealPass.hiddenEdgeColor.set('#ffffff');
  composer.addPass(revealPass);

  const outlinePass = new OutlinePass(
    new THREE.Vector2(window.innerWidth, window.innerHeight), scene, camera);
    outlinePass.selectedObjects = []; 
    outlinePass.edgeStrength = 4;
    outlinePass.edgeGlow = 1;
    outlinePass.edgeThickness = 2.5;
    outlinePass.visibleEdgeColor.set('#ffffff');
    outlinePass.hiddenEdgeColor.set('#ffffff');
    outlinePass.blending = THREE.AdditiveBlending;
  composer.addPass(outlinePass);

  const gammaCorrectionPass = new ShaderPass(GammaCorrectionShader);
  composer.addPass(gammaCorrectionPass);

  return { outlinePass, passivePass, featurePass, invitePass, revealPass, composer };
}

export default applyPostProcessing;

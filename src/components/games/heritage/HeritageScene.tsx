'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { HeritageSiteId } from '@/lib/games/heritage';
import { SceneContext, useSceneState, type SceneState } from './kit';
import { MODELS, SHOTS, type Shot } from './models';

export interface HeritageSceneProps {
  siteId: HeritageSiteId;
  /** Typing progress, 0 to 1. */
  progress: number;
  done: boolean;
  /** Reduced motion: a still, finished view. */
  reduced: boolean;
  /** Weaker devices: no shadows, lower resolution. */
  lite: boolean;
  label: string;
}

/** The page's own theme colours, kept up to date when the theme changes. */
function useThemeColors() {
  const read = () => {
    if (typeof window === 'undefined') return { bg: '#181c22', main: '#4fd1a1' };
    const style = getComputedStyle(document.documentElement);
    const valid = (v: string, fallback: string) => {
      const value = v.trim();
      return /^#|^rgb/.test(value) ? value : fallback;
    };
    return { bg: valid(style.getPropertyValue('--bg-color'), '#181c22'), main: valid(style.getPropertyValue('--main-color'), '#4fd1a1') };
  };
  const [colors, setColors] = useState(read);
  useEffect(() => {
    const observer = new MutationObserver(() => setColors(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    return () => observer.disconnect();
  }, []);
  return colors;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Moves the camera from the wide opening shot to the close one as the passage is typed. */
function CameraRig({ shot }: { shot: Shot }) {
  const state = useSceneState();
  const camera = useThree((s) => s.camera);
  const drift = useRef(0);
  const look = useRef(new THREE.Vector3(...shot.target));
  useFrame((_, dt) => {
    const s = state.current;
    const step = Math.min(dt, 0.1);
    s.time += step;
    if (s.reduced) s.shown = 1;
    else s.shown += (s.target - s.shown) * (1 - Math.exp(-step * 2.4));
    const e = s.reduced ? 0.55 : easeInOut(Math.min(1, s.shown));
    // At rest the view sways gently; once the place is complete it turns slowly round it.
    let sway = 0;
    if (!s.reduced) sway = s.done ? drift.current + step * 0.12 : s.target === 0 ? Math.sin(s.time * 0.25) * 0.16 : drift.current * 0.98;
    drift.current = sway;
    const angle = lerp(shot.from.angle, shot.to.angle, e) + sway;
    // Narrow views (phones) step back so the whole place stays in frame.
    const aspect = (camera as THREE.PerspectiveCamera).aspect || 2;
    const radius = lerp(shot.from.radius, shot.to.radius, e) * Math.max(1, 2 / aspect) ** 0.75;
    const height = lerp(shot.from.height, shot.to.height, e);
    camera.position.set(Math.sin(angle) * radius, height, Math.cos(angle) * radius);
    look.current.set(...shot.target);
    camera.lookAt(look.current);
  });
  return null;
}

/** A thin ring in the theme's colour that lights up round the base when the place is complete. */
function Halo({ color }: { color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  const material = useRef(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 }));
  const state = useSceneState();
  useEffect(() => {
    material.current.color.set(color);
  }, [color]);
  useFrame((_, dt) => {
    const target = state.current.done ? 0.9 : 0;
    const m = material.current;
    m.opacity = state.current.reduced ? target : m.opacity + (target - m.opacity) * Math.min(1, dt * 2);
    if (ref.current) ref.current.visible = m.opacity > 0.01;
  });
  return (
    <mesh ref={ref} material={material.current} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
      <torusGeometry args={[9.75, 0.07, 6, 96]} />
    </mesh>
  );
}

function Lights({ lite }: { lite: boolean }) {
  return (
    <>
      <hemisphereLight args={['#e6eeff', '#6b5a45', 1.15]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[9, 15, 7]}
        intensity={2.4}
        color="#fff4e0"
        castShadow={!lite}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-10, 6, -8]} intensity={0.5} color="#b8c8ff" />
    </>
  );
}

/** The 3D diorama of one heritage place. Loaded only on the game's page. */
export default function HeritageScene({ siteId, progress, done, reduced, lite, label }: HeritageSceneProps) {
  const state = useRef<SceneState>({ target: progress, shown: reduced ? 1 : progress, done, reduced, time: 0 });
  state.current.target = progress;
  state.current.done = done;
  state.current.reduced = reduced;
  const colors = useThemeColors();

  // A new place starts from the opening shot.
  useEffect(() => {
    state.current.shown = state.current.reduced ? 1 : 0;
  }, [siteId]);

  const Model = MODELS[siteId];
  const shot = SHOTS[siteId];
  const start = new THREE.Vector3(Math.sin(shot.from.angle) * shot.from.radius, shot.from.height, Math.cos(shot.from.angle) * shot.from.radius);

  return (
    <div className="h-full w-full" role="img" aria-label={label} data-testid="heritage-canvas">
      <Canvas
        shadows={!lite}
        dpr={lite ? 1 : [1, 1.75]}
        frameloop={reduced ? 'demand' : 'always'}
        camera={{ fov: 34, near: 0.5, far: 120, position: start.toArray() }}
        gl={{ antialias: !lite, powerPreference: lite ? 'low-power' : 'high-performance' }}
      >
        <SceneContext.Provider value={state}>
          <color attach="background" args={[colors.bg]} />
          <fog attach="fog" args={[colors.bg, 30, 62]} />
          <Lights lite={lite} />
          <CameraRig key={siteId} shot={shot} />
          <group key={siteId}>
            <Model />
          </group>
          <Halo color={colors.main} />
        </SceneContext.Provider>
      </Canvas>
    </div>
  );
}

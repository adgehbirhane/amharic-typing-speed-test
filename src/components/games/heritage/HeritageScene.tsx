'use client';

import React, { Suspense, use, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Cloud, Clouds, Html } from '@react-three/drei';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import * as THREE from 'three';
import type { HeritageSiteId } from '@/lib/games/heritage';
import { Grass, SceneContext, Sphere, smoothstep, useSceneState, mat, type SceneState, type Vec3 } from './kit';
import { MODELS, distanceToPath, simienHeight } from './models';
import { WALKS, konsoHeight, type Walk } from './walks';

export interface HeritageSceneProps {
  siteId: HeritageSiteId;
  /** Share of the passage typed correctly, 0 to 1: how far along the route the visitor is. */
  progress: number;
  done: boolean;
  /** Reduced motion: the view moves with typing but without gliding, swaying or bobbing. */
  reduced: boolean;
  /** Weaker devices: no shadows, lower resolution. */
  lite: boolean;
  locale: 'am' | 'en';
  label: string;
  /** Called when the visitor reaches a landmark, with its index. */
  onLandmark?: (index: number) => void;
}

const HORIZON = '#cfdde6';
const ZENITH = '#5f97cf';

/** A sky dome that fades from blue overhead to a pale haze at the horizon. */
function Sky() {
  const geometry = useMemo(() => {
    const g = new THREE.SphereGeometry(95, 24, 12);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const top = new THREE.Color(ZENITH);
    const low = new THREE.Color(HORIZON);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      c.copy(low).lerp(top, smoothstep(0, 0.6, pos.getY(i) / 95));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }), []);
  return <mesh geometry={geometry} material={material} renderOrder={-1} />;
}

function Lights({ lite }: { lite: boolean }) {
  return (
    <>
      <hemisphereLight args={['#e6eeff', '#6b5a45', 0.55]} />
      <directionalLight
        position={[9, 15, 7]}
        intensity={2.6}
        color="#fff4e0"
        castShadow={!lite}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={1}
        shadow-camera-far={50}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-10, 6, -8]} intensity={0.3} color="#b8c8ff" />
    </>
  );
}

const ease = (t: number) => t * t * (3 - 2 * t);

/** Where the visitor stands and looks at a share `u` of the route (used by the rig and by tests). */
export function viewAt(walk: Walk, curve: THREE.CatmullRomCurve3, u: number, done = false) {
  const pos = curve.getPointAt(Math.min(1, Math.max(0, u)));
  const y = (walk.ground ? walk.ground(pos.x, pos.z) : pos.y) + walk.eye;
  const ahead = new THREE.Vector3();
  if (u < 0.97) curve.getPointAt(Math.min(1, u + 0.05), ahead);
  else ahead.copy(pos).addScaledVector(curve.getTangentAt(1), 2);
  ahead.y = walk.ground ? walk.ground(ahead.x, ahead.z) + walk.eye - 0.08 : y - 0.05;
  const target = ahead.clone();
  let reached = -1;
  const lm = new THREE.Vector3();
  walk.landmarks.forEach((l, i) => {
    if (u >= l.at - 0.02) reached = i;
    const w = ease(Math.max(0, 1 - Math.abs(u - l.at) / 0.1));
    const hold = done && i === walk.landmarks.length - 1 ? 1 : w;
    if (hold > 0) target.lerp(lm.set(...l.look), hold * 0.85);
  });
  return { position: new THREE.Vector3(pos.x, y, pos.z), target, reached };
}

export function walkCurve(walk: Walk) {
  return new THREE.CatmullRomCurve3(walk.points.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
}

/** Carries the visitor along the route: one step for every correct character, eyes on what they pass. */
function WalkRig({ walk, onLandmark }: { walk: Walk; onLandmark?: (index: number) => void }) {
  const state = useSceneState();
  const camera = useThree((s) => s.camera);
  const curve = useMemo(() => walkCurve(walk), [walk]);
  const look = useRef<THREE.Vector3 | null>(null);
  const eyeY = useRef<number | null>(null);
  const reached = useRef(-1);

  useFrame((_, dt) => {
    const s = state.current;
    const step = Math.min(dt, 0.1);
    s.time += step;
    if (s.reduced) s.build = 1;
    else if (s.build < 1) s.build = Math.min(1, s.build + step / 1.4);
    // Glide towards where the typing has got to; with reduced motion, go straight there.
    const before = s.shown;
    s.shown = s.reduced ? s.target : s.shown + (s.target - s.shown) * (1 - Math.exp(-step * 2.6));
    const speed = Math.abs(s.shown - before) / Math.max(step, 0.001);

    const view = viewAt(walk, curve, s.shown, s.done);
    const y = view.position.y;
    eyeY.current = eyeY.current === null || s.reduced ? y : eyeY.current + (y - eyeY.current) * (1 - Math.exp(-step * 5));
    if (view.reached > reached.current) {
      reached.current = view.reached;
      onLandmark?.(view.reached);
    }

    let bob = 0;
    if (!s.reduced) {
      if (walk.boat) bob = Math.sin(s.time * 1.8) * 0.025;
      else bob = Math.sin(s.time * 9) * 0.018 * Math.min(1, speed * 6);
      // Waiting at the start, the visitor looks around a little.
      if (s.target === 0) view.target.x += Math.sin(s.time * 0.35) * 0.6;
    }
    camera.position.set(view.position.x, eyeY.current + bob, view.position.z);
    if (!look.current || s.reduced) look.current = view.target.clone();
    else look.current.lerp(view.target, 1 - Math.exp(-step * 3));
    camera.lookAt(look.current);
    if (walk.boat && !s.reduced) camera.rotateZ(Math.sin(s.time * 1.3) * 0.015);
  });
  return null;
}

/** The bow of the visitor's own tankwa, kept just below the view. */
function Bow() {
  const ref = useRef<THREE.Group>(null);
  const camera = useThree((s) => s.camera);
  const tmp = useMemo(() => ({ offset: new THREE.Vector3(), dir: new THREE.Vector3() }), []);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    tmp.dir.set(0, 0, -1).applyQuaternion(camera.quaternion);
    tmp.dir.y = 0;
    tmp.dir.normalize();
    g.position.set(camera.position.x + tmp.dir.x * 0.85, 0.16, camera.position.z + tmp.dir.z * 0.85);
    g.rotation.set(0, Math.atan2(-tmp.dir.x, -tmp.dir.z), 0);
  });
  return (
    <group ref={ref}>
      <Sphere radius={1} scale={[0.22, 0.12, 0.95]} color="#b9a15a" detail={1} cast={false} />
      <mesh position={[0, 0.12, -0.92]} rotation={[0.9, 0, 0]} material={mat('#b9a15a')}>
        <cylinderGeometry args={[0.03, 0.07, 0.34, 5]} />
      </mesh>
    </group>
  );
}

/** Signs that rise over each landmark as the visitor reaches it. */
function Signs({ walk, locale }: { walk: Walk; locale: 'am' | 'en' }) {
  const state = useSceneState();
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  useFrame(() => {
    const u = state.current.shown;
    walk.landmarks.forEach((l, i) => {
      const el = refs.current[i];
      if (el) el.classList.toggle('is-on', u >= l.at - 0.03);
    });
  });
  return (
    <>
      {walk.landmarks.map((l, i) => (
        <Html key={i} position={l.label} center zIndexRange={[10, 0]} pointerEvents="none">
          <div
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="heritage-sign"
            aria-hidden="true"
          >
            <span className="heritage-sign-dot" />
            {locale === 'en' ? l.name.en : l.name.am}
          </div>
        </Html>
      ))}
    </>
  );
}

/** Where grass grows at each place: its colour and how much, kept off paths and buildings. */
const GRASS: Partial<Record<HeritageSiteId, { color: string; count: number; radius: number; where?: (x: number, z: number) => boolean; ground?: (x: number, z: number) => number }>> = {
  aksum: { color: '#9c9a56', count: 2200, radius: 18, where: (x, z) => !(Math.abs(x) < 1.8 && Math.abs(z) < 1.4) },
  simien: { color: '#86a052', count: 1800, radius: 9.2, ground: simienHeight, where: (x, z) => simienHeight(x, z) < 1.8 },
  gondar: { color: '#7f9446', count: 2400, radius: 17, where: (x, z) => Math.hypot(x, z) > 8.2 || (Math.hypot(x, z) < 7.1 && !(Math.abs(x) < 3.4 && z > -3.2 && z < 1.4)) },
  lalibela: { color: '#8f8b52', count: 1600, radius: 15, where: (x, z) => Math.hypot(x, z) > 5.7 },
  harar: { color: '#9a9656', count: 500, radius: 15, where: (x, z) => Math.hypot(x, z) > 8 },
  tiya: { color: '#86994a', count: 2600, radius: 16 },
  konso: {
    color: '#8aa04a',
    count: 1600,
    radius: 8.9,
    ground: konsoHeight,
    // Off the stone edges of each terrace.
    where: (x, z) => {
      const r = Math.hypot(x, z);
      return r > 2.2 && r - Math.floor(r) > 0.12 && r - Math.floor(r) < 0.9;
    },
  },
};

function SiteGrass({ siteId, walk, lite }: { siteId: HeritageSiteId; walk: Walk; lite: boolean }) {
  const config = GRASS[siteId];
  const where = useMemo(() => {
    if (!config) return undefined;
    return (x: number, z: number) => distanceToPath([x, 0, z] as Vec3, walk.points) > 0.55 && (config.where ? config.where(x, z) : true);
  }, [config, walk]);
  if (!config) return null;
  return <Grass seed={siteId.length * 31} count={lite ? Math.round(config.count / 3) : config.count} radius={config.radius} color={config.color} where={where} ground={config.ground} />;
}

// The sky light and cloud picture load in their own small files, after the scene.
const skyFile = import('@pmndrs/assets/hdri/sky.exr');
const cloudFile = import('@pmndrs/assets/textures/cloud.webp');

/** Real sky light (a CC0 Poly Haven sky) for natural shading and reflections. */
function SkyLight() {
  const url = use(skyFile).default;
  const texture = useLoader(EXRLoader, url);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = texture;
    scene.environmentIntensity = 0.75;
    return () => {
      scene.environment = null;
    };
  }, [scene, texture]);
  return null;
}

/** Soft clouds drifting high over the place. */
function Sky3DClouds() {
  const cloudTexture = use(cloudFile).default;
  return (
    <Clouds material={THREE.MeshLambertMaterial} texture={cloudTexture} limit={120}>
      <Cloud seed={3} position={[-18, 22, -30]} bounds={[14, 2, 6]} segments={14} volume={10} color="#ffffff" opacity={0.75} speed={0.06} fade={60} />
      <Cloud seed={7} position={[22, 26, -20]} bounds={[16, 2, 8]} segments={14} volume={12} color="#f4f6fa" opacity={0.7} speed={0.05} fade={60} />
      <Cloud seed={11} position={[4, 24, 34]} bounds={[18, 2, 6]} segments={12} volume={10} color="#ffffff" opacity={0.65} speed={0.04} fade={60} />
    </Clouds>
  );
}

/** Redraws a still (reduced motion) scene when the typing moves on. */
function Redraw({ progress }: { progress: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
  }, [progress, invalidate]);
  return null;
}

/** A walk through one heritage place in 3D. Loaded only on the game's page. */
export default function HeritageScene({ siteId, progress, done, reduced, lite, locale, label, onLandmark }: HeritageSceneProps) {
  const state = useRef<SceneState>({ target: progress, shown: progress, build: reduced ? 1 : 0, done, reduced, time: 0 });
  state.current.target = progress;
  state.current.done = done;
  state.current.reduced = reduced;

  // A new place starts at the beginning of its route and assembles itself.
  useEffect(() => {
    state.current.shown = state.current.target;
    state.current.build = state.current.reduced ? 1 : 0;
  }, [siteId]);

  const Model = MODELS[siteId];
  const walk = WALKS[siteId];
  const start = walk.points[0];

  return (
    <div className="h-full w-full" role="img" aria-label={label} data-testid="heritage-canvas">
      <Canvas
        shadows={lite ? false : 'soft'}
        dpr={lite ? 1 : [1, 1.75]}
        frameloop={reduced ? 'demand' : 'always'}
        camera={{ fov: 58, near: 0.05, far: 200, position: [start[0], start[1] + walk.eye, start[2]] }}
        gl={{ antialias: !lite, powerPreference: lite ? 'low-power' : 'high-performance' }}
      >
        <SceneContext.Provider value={state}>
          <color attach="background" args={[HORIZON]} />
          <fogExp2 attach="fog" args={[HORIZON, 0.016]} />
          <Sky />
          <Suspense fallback={null}>
            <SkyLight />
            {!lite && <Sky3DClouds />}
          </Suspense>
          <Lights lite={lite} />
          <WalkRig key={siteId} walk={walk} onLandmark={onLandmark} />
          <group key={siteId}>
            <Model />
            <SiteGrass siteId={siteId} walk={walk} lite={lite} />
            <Signs walk={walk} locale={locale} />
            {walk.boat && <Bow />}
          </group>
          {reduced && <Redraw progress={progress} />}
        </SceneContext.Provider>
      </Canvas>
    </div>
  );
}

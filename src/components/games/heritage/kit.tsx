'use client';

import React, { createContext, useContext, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Small building kit for the heritage dioramas: shared geometry and materials (so a
 * scene of a few hundred parts stays cheap), and <Piece>, which raises a part out of
 * the ground as the typing progress reaches it.
 */

export type Vec3 = [number, number, number];

export interface SceneState {
  /** Typing progress, 0 to 1, as the game reports it. */
  target: number;
  /** Progress as shown: follows `target` smoothly. */
  shown: number;
  /** How far the place has assembled itself, 0 to 1 (a short flourish when it opens). */
  build: number;
  done: boolean;
  reduced: boolean;
  /** Seconds since the scene opened, for idle motion. */
  time: number;
}

export const SceneContext = createContext<MutableRefObject<SceneState> | null>(null);

export function useSceneState(): MutableRefObject<SceneState> {
  const state = useContext(SceneContext);
  if (!state) throw new Error('useSceneState must be used inside a heritage scene');
  return state;
}

export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** A repeatable pseudo-random sequence, so every visit draws the same scene. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const materials = new Map<string, THREE.MeshStandardMaterial>();

let grain: THREE.DataTexture | null = null;

/**
 * A tileable grain made here in the browser (no download): soft value noise in a few
 * octaves, like weathered stone, packed earth or old plaster.
 */
export function grainTexture(): THREE.DataTexture {
  if (grain) return grain;
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const rand = seeded(97);
  const lattice = (n: number) => Array.from({ length: n * n }, () => rand());
  const octaves = [4, 8, 16, 32].map((n) => ({ n, v: lattice(n) }));
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let value = 0;
      let weight = 0;
      octaves.forEach(({ n, v }, o) => {
        const fx = (x / size) * n;
        const fy = (y / size) * n;
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const tx = smooth(fx - x0);
        const ty = smooth(fy - y0);
        const at = (i: number, j: number) => v[((j % n) * n + (i % n)) % (n * n)];
        const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx;
        const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx;
        const w = 1 / (o + 1);
        value += (top + (bottom - top) * ty) * w;
        weight += w;
      });
      const g = Math.round((value / weight) * 255);
      data.set([g, g, g, 255], (y * size + x) * 4);
    }
  }
  grain = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.magFilter = THREE.LinearFilter;
  grain.minFilter = THREE.LinearMipmapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  return grain;
}

/**
 * Adds surface grain to a standard material, mapped by world position on all three axes so
 * it never stretches over a tall stela or a long wall, at two scales for near and far detail.
 */
export function withGrain<T extends THREE.MeshStandardMaterial>(material: T, strength = 0.16): T {
  const texture = grainTexture();
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uGrain = { value: texture };
    shader.uniforms.uGrainStrength = { value: strength };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGrainPos;\nvarying vec3 vGrainNormal;')
      .replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nvGrainPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvGrainNormal = normalize(mat3(modelMatrix) * objectNormal);',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uGrain;\nuniform float uGrainStrength;\nvarying vec3 vGrainPos;\nvarying vec3 vGrainNormal;\nfloat grainAt(vec3 p, vec3 w) { return texture2D(uGrain, p.yz).r * w.x + texture2D(uGrain, p.xz).r * w.y + texture2D(uGrain, p.xy).r * w.z; }')
      .replace(
        '#include <map_fragment>',
        '#include <map_fragment>\nvec3 gw = abs(vGrainNormal); gw /= max(gw.x + gw.y + gw.z, 0.0001);\nfloat gFine = grainAt(vGrainPos * 1.6, gw);\nfloat gCoarse = grainAt(vGrainPos * 0.22, gw);\ndiffuseColor.rgb *= 1.0 + uGrainStrength * ((gFine - 0.5) * 1.2 + (gCoarse - 0.5) * 0.9);',
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (gFine - 0.5) * 0.25, 0.04, 1.0);',
      );
  };
  material.customProgramCacheKey = () => `grain-${strength}`;
  return material;
}

/** One material per colour, shared by every part that uses it, with a weathered surface. */
export function mat(color: string, extra?: { emissive?: string; roughness?: number; metalness?: number; opacity?: number; flat?: boolean }): THREE.MeshStandardMaterial {
  const key = `${color}|${extra?.emissive ?? ''}|${extra?.roughness ?? ''}|${extra?.metalness ?? ''}|${extra?.opacity ?? ''}|${extra?.flat ?? ''}`;
  let m = materials.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      flatShading: extra?.flat ?? false,
      roughness: extra?.roughness ?? 0.9,
      metalness: extra?.metalness ?? 0,
      emissive: extra?.emissive ?? '#000000',
      transparent: extra?.opacity !== undefined,
      opacity: extra?.opacity ?? 1,
    });
    if (!extra?.emissive) withGrain(m);
    materials.set(key, m);
  }
  return m;
}

const geometries = new Map<string, THREE.BufferGeometry>();
function geo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geometries.get(key);
  if (!g) {
    g = make();
    geometries.set(key, g);
  }
  return g;
}

interface PartProps {
  position?: Vec3;
  rotation?: Vec3;
  color: string;
  cast?: boolean;
  receive?: boolean;
  material?: THREE.Material;
}

/** A box `size` big, centred on `position`. */
export function Box({ size, position, rotation, color, cast = true, receive = true, material }: PartProps & { size: Vec3 }) {
  return (
    <mesh
      geometry={geo('box', () => new THREE.BoxGeometry(1, 1, 1))}
      material={material ?? mat(color)}
      position={position}
      rotation={rotation}
      scale={size}
      castShadow={cast}
      receiveShadow={receive}
    />
  );
}

/** A cylinder (or cone, with `top` 0) standing on `position`'s centre. */
export function Cylinder({
  radius,
  top,
  height,
  segments = 12,
  position,
  rotation,
  color,
  cast = true,
  receive = true,
  material,
  open = false,
}: PartProps & { radius: number; top?: number; height: number; segments?: number; open?: boolean }) {
  const t = top ?? radius;
  return (
    <mesh
      geometry={geo(`cyl-${t / radius}-${segments}-${open}`, () => new THREE.CylinderGeometry(t / radius, 1, 1, segments, 1, open))}
      material={material ?? mat(color)}
      position={position}
      rotation={rotation}
      scale={[radius, height, radius]}
      castShadow={cast}
      receiveShadow={receive}
    />
  );
}

/** A sphere, or part of one: `half` gives a dome. */
export function Sphere({ radius, scale, half = false, detail = 1, position, rotation, color, cast = true, receive = true, material }: PartProps & { radius: number; scale?: Vec3; half?: boolean; detail?: number }) {
  const g = half
    ? geo(`dome-${detail}`, () => new THREE.SphereGeometry(1, 10 * detail, 5 * detail, 0, Math.PI * 2, 0, Math.PI / 2))
    : geo(`ico-${detail}`, () => new THREE.IcosahedronGeometry(1, detail));
  const s = scale ?? [1, 1, 1];
  return (
    <mesh
      geometry={g}
      material={material ?? mat(color)}
      position={position}
      rotation={rotation}
      scale={[radius * s[0], radius * s[1], radius * s[2]]}
      castShadow={cast}
      receiveShadow={receive}
    />
  );
}

/**
 * A group that rises out of the ground and settles as progress passes `at`.
 * With reduced motion it is simply there.
 */
export function Piece({
  at,
  span = 0.1,
  rise = 1.2,
  grow = 0.5,
  position = [0, 0, 0],
  rotation,
  children,
}: {
  at: number;
  span?: number;
  rise?: number;
  /** How small it starts, as a share of full size. */
  grow?: number;
  position?: Vec3;
  rotation?: Vec3;
  children: React.ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const state = useSceneState();
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const v = state.current.reduced ? 1 : smoothstep(at, at + span, state.current.build);
    g.visible = v > 0.002;
    g.position.set(position[0], position[1] - (1 - v) * rise, position[2]);
    const k = 1 - (1 - v) * (1 - grow);
    g.scale.set(k, k, k);
  });
  return (
    <group ref={ref} position={position} rotation={rotation}>
      {children}
    </group>
  );
}

/** A juniper or eucalyptus-like tree: trunk and two cones. */
export function Tree({ position, scale = 1, color = '#4f7a3a' }: { position: Vec3; scale?: number; color?: string }) {
  return (
    <group position={position} scale={scale}>
      <Cylinder radius={0.08} height={0.6} position={[0, 0.3, 0]} color="#6b4a2f" segments={6} />
      <Cylinder radius={0.55} top={0} height={1.1} position={[0, 1.0, 0]} color={color} segments={7} />
      <Cylinder radius={0.4} top={0} height={0.9} position={[0, 1.55, 0]} color={color} segments={7} />
    </group>
  );
}

/** A flat-topped acacia, the tree of the southern lowlands. */
export function Acacia({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <Cylinder radius={0.07} top={0.05} height={1.1} position={[0, 0.55, 0]} color="#6b4a2f" segments={6} />
      <Box size={[0.06, 0.6, 0.06]} position={[0.18, 1.05, 0]} rotation={[0, 0, -0.6]} color="#6b4a2f" />
      <Sphere radius={0.9} scale={[1, 0.28, 0.8]} position={[0.1, 1.35, 0]} color="#6f8a3c" />
    </group>
  );
}

/** A loose scatter of rocks and shrubs on a diorama top, kept clear of `keepOut`. */
export function Scatter({ seed, count, radius, keepOut = 0, colors }: { seed: number; count: number; radius: number; keepOut?: number; colors: string[] }) {
  const items = useMemo(() => {
    const rand = seeded(seed);
    const out: { p: Vec3; s: number; c: string; r: number }[] = [];
    while (out.length < count) {
      const a = rand() * Math.PI * 2;
      const d = keepOut + rand() * (radius - keepOut);
      out.push({ p: [Math.cos(a) * d, 0.05, Math.sin(a) * d], s: 0.12 + rand() * 0.25, c: colors[Math.floor(rand() * colors.length)], r: rand() * 3 });
    }
    return out;
  }, [seed, count, radius, keepOut, colors]);
  return (
    <>
      {items.map((it, i) => (
        <Sphere key={i} radius={it.s} scale={[1.2, 0.7, 1]} position={it.p} rotation={[0, it.r, 0]} color={it.c} detail={0} />
      ))}
    </>
  );
}

/** The ground the place stands on, reaching to the horizon so a visitor never sees an edge. */
export function Base({ top, radius = 70 }: { top: string; side?: string; radius?: number }) {
  return <Cylinder radius={radius} height={0.5} position={[0, -0.25, 0]} color={top} segments={64} cast={false} />;
}

/** Low hills and mountains far off, fading into the haze. */
export function Horizon({ seed, color, height = 6, from = 26, to = 46, count = 26 }: { seed: number; color: string; height?: number; from?: number; to?: number; count?: number }) {
  const hills = useMemo(() => {
    const rand = seeded(seed);
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + rand() * 0.2;
      const d = from + rand() * (to - from);
      return { p: [Math.sin(a) * d, -0.5, Math.cos(a) * d] as Vec3, r: 4 + rand() * 6, h: height * (0.5 + rand() * 0.8), turn: rand() * 3 };
    });
  }, [seed, count, from, to, height]);
  return (
    <>
      {hills.map((h, i) => (
        <Cylinder key={i} radius={h.r} top={h.r * 0.25} height={h.h} position={[h.p[0], h.p[1] + h.h / 2, h.p[2]]} rotation={[0, h.turn, 0]} color={color} segments={6} cast={false} receive={false} />
      ))}
    </>
  );
}

/**
 * Tufts of grass that sway in the wind, drawn as one instanced mesh so a few thousand
 * cost about as much as a single object. `where` keeps them off paths and buildings.
 */
export function Grass({
  seed,
  count,
  radius,
  color,
  where,
  ground,
  height = 0.32,
}: {
  seed: number;
  count: number;
  radius: number;
  color: string;
  where?: (x: number, z: number) => boolean;
  ground?: (x: number, z: number) => number;
  height?: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const state = useSceneState();
  const geometry = useMemo(() => {
    // Three crossed blades, narrow at the tip.
    const g = new THREE.BufferGeometry();
    const verts: number[] = [];
    for (let b = 0; b < 3; b++) {
      const a = (b / 3) * Math.PI;
      const dx = Math.cos(a) * 0.06;
      const dz = Math.sin(a) * 0.06;
      const lean = (b - 1) * 0.05;
      verts.push(-dx, 0, -dz, dx, 0, dz, lean, 1, lean * 0.5);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const time = useRef({ value: 0 });
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.95 });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time.current;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvec4 grassBase = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);\nfloat sway = sin(uTime * 1.6 + grassBase.x * 0.7 + grassBase.z * 0.5) * 0.12 * position.y;\ntransformed.x += sway;\ntransformed.z += sway * 0.5;',
        );
    };
    return m;
  }, []);
  const placed = useMemo(() => {
    const rand = seeded(seed);
    const out: { x: number; z: number; s: number; r: number; tint: number }[] = [];
    let tries = 0;
    while (out.length < count && tries < count * 8) {
      tries++;
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * radius;
      const x = Math.cos(a) * d;
      const z = Math.sin(a) * d;
      if (where && !where(x, z)) continue;
      out.push({ x, z, s: 0.6 + rand() * 0.9, r: rand() * Math.PI, tint: rand() });
    }
    return out;
  }, [seed, count, radius, where]);
  React.useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const base = new THREE.Color(color);
    const c = new THREE.Color();
    placed.forEach((p, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.r);
      m.compose(new THREE.Vector3(p.x, ground ? ground(p.x, p.z) : 0, p.z), q, new THREE.Vector3(p.s, p.s * height, p.s));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.copy(base).offsetHSL(0, 0, (p.tint - 0.5) * 0.12));
    });
    mesh.count = placed.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [placed, color, ground, height]);
  useFrame(() => {
    time.current.value = state.current.reduced ? 0 : state.current.time;
  });
  return <instancedMesh ref={ref} args={[geometry, material, Math.max(1, placed.length)]} receiveShadow />;
}

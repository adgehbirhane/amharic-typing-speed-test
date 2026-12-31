'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { HeritageSiteId } from '@/lib/games/heritage';
import { Acacia, Base, Box, Cylinder, Horizon, Piece, Scatter, Sphere, Tree, mat, seeded, smoothstep, useSceneState, withGrain, type Vec3 } from './kit';

/**
 * Low-poly dioramas of the heritage places. Each one builds itself as the passage is
 * typed: the stela rises storey by storey, the rock around Bete Giyorgis is cut away,
 * Harar's wall closes its ring. Proportions follow the real places, simplified.
 */

const DARK = '#2d2622';

/* ------------------------------------------------------------------ Aksum */

const GRANITE = '#a59d92';
const GRANITE_DARK = '#8f877c';

function Storey({ y, first }: { y: number; first: boolean }) {
  return (
    <group position={[0, y, 0]}>
      <Box size={[0.95, 0.8, 0.6]} position={[0, 0.4, 0]} color={GRANITE} />
      {/* The carved beam band of each floor, with its row of round beam ends. */}
      <Box size={[1.0, 0.1, 0.65]} position={[0, 0.05, 0]} color={GRANITE_DARK} />
      {[-0.3, 0, 0.3].map((x) => (
        <Cylinder key={x} radius={0.045} height={0.05} position={[x, 0.05, 0.33]} rotation={[Math.PI / 2, 0, 0]} color={GRANITE} segments={8} cast={false} />
      ))}
      {first ? (
        <>
          <Box size={[0.34, 0.56, 0.04]} position={[0, 0.38, 0.31]} color={DARK} cast={false} />
          <Box size={[0.07, 0.07, 0.04]} position={[0, 0.38, 0.34]} color={GRANITE_DARK} cast={false} />
        </>
      ) : (
        [-0.2, 0.2].map((x) => (
          <React.Fragment key={x}>
            <Box size={[0.2, 0.34, 0.04]} position={[x, 0.46, 0.31]} color={DARK} cast={false} />
            <Box size={[0.2, 0.34, 0.04]} position={[x, 0.46, -0.31]} color={DARK} cast={false} />
          </React.Fragment>
        ))
      )}
    </group>
  );
}

function Stela({ position, height, turn }: { position: Vec3; height: number; turn: number }) {
  return (
    <group position={position} rotation={[0, turn, 0]}>
      <Box size={[0.55, height, 0.3]} position={[0, height / 2, 0]} color={GRANITE} />
      <Cylinder radius={0.275} height={0.3} position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]} color={GRANITE} segments={10} />
    </group>
  );
}

export function Aksum() {
  const storeys = 9;
  const top = 0.6 + storeys * 0.8;
  return (
    <>
      <Base top="#a3a061" />
      <Horizon seed={5} color="#9a9b86" height={3.5} from={30} to={52} count={32} />
      <Scatter seed={3} count={26} radius={9} keepOut={2.4} colors={['#8d8a52', '#7d7a4a', '#9a9183']} />
      <Piece at={0} span={0.08} rise={0.6}>
        <Box size={[3.2, 0.3, 2.4]} position={[0, 0.15, 0]} color="#8c8378" />
        <Box size={[2.4, 0.3, 1.8]} position={[0, 0.45, 0]} color="#958c80" />
      </Piece>
      {Array.from({ length: storeys }, (_, i) => (
        <Piece key={i} at={0.16 + i * 0.065} span={0.08} rise={0.7} grow={0.85}>
          <Storey y={0.6 + i * 0.8} first={i === 0} />
        </Piece>
      ))}
      <Piece at={0.76} span={0.08} rise={0.7}>
        <Cylinder radius={0.475} height={0.6} position={[0, top, 0]} rotation={[Math.PI / 2, 0, 0]} color={GRANITE} segments={14} />
      </Piece>
      {(
        [
          [[-3.3, 0, 1.6], 3.2, 0.2],
          [[3.0, 0, 2.4], 2.4, -0.3],
          [[-2.2, 0, -2.6], 4.1, 0.1],
          [[3.6, 0, -1.1], 2.9, 0.4],
          [[-4.8, 0, -0.4], 2.2, -0.2],
        ] as [Vec3, number, number][]
      ).map(([p, h, r], i) => (
        <Piece key={i} at={0.04 + i * 0.03} rise={h}>
          <Stela position={p} height={h} turn={r} />
        </Piece>
      ))}
      {/* The Great Stela, about 33 m long, lies broken where it fell. */}
      <Piece at={0.84} span={0.1} rise={1}>
        <Box size={[3.2, 0.85, 1.35]} position={[-4.1, 0.42, -5.3]} rotation={[0, 0.06, 0.03]} color={GRANITE_DARK} />
        <Box size={[2.7, 0.8, 1.3]} position={[-0.9, 0.4, -5.5]} rotation={[0, -0.05, 0]} color={GRANITE_DARK} />
        <Box size={[3.4, 0.75, 1.25]} position={[2.5, 0.38, -5.2]} rotation={[0, 0.12, -0.02]} color={GRANITE_DARK} />
        <Cylinder radius={0.62} height={1.25} position={[4.4, 0.38, -4.9]} rotation={[Math.PI / 2, 0, 0.12]} color={GRANITE_DARK} segments={12} />
      </Piece>
      {/* King Ezana's stone with its inscriptions. */}
      <Piece at={0.88} rise={1.2} position={[1.0, 0, -3.2]} rotation={[0, -0.9, 0]}>
        <Box size={[0.9, 1.2, 0.22]} position={[0, 0.6, 0]} color="#8d857a" />
        {[0.95, 0.82, 0.69, 0.56, 0.43, 0.3].map((y) => (
          <Box key={y} size={[0.66, 0.025, 0.02]} position={[0, y, 0.12]} color="#5e574e" cast={false} />
        ))}
        <Box size={[1.1, 0.12, 0.4]} position={[0, 0.06, 0]} color="#7b7368" />
      </Piece>
      <Piece at={0.9}>
        <Tree position={[6.4, 0, 2.6]} scale={1.2} />
        <Tree position={[-6.8, 0, 2.8]} scale={1} />
        <Tree position={[5.8, 0, -3.8]} scale={0.9} />
      </Piece>
    </>
  );
}

/* ----------------------------------------------------------------- Simien */

const RIM = 9.5;

function cliffEdge(x: number) {
  return -0.4 + 1.1 * Math.sin(x * 0.55) + 0.5 * Math.sin(x * 1.7 + 1);
}

export function simienHeight(x: number, z: number) {
  const edge = cliffEdge(x);
  const bump = 0.25 * Math.sin(x * 2.1) * Math.cos(z * 1.7) + 0.18 * Math.sin(x * 4.3 + z * 3.1);
  // A high tableland behind the edge, with Ras Dashen rising from it.
  const peak = 2.6 * Math.exp(-((x + 3.2) ** 2 + (z + 5.6) ** 2) / 5);
  const plateau = 4.4 + bump + peak;
  // Rolling ground far below the cliffs.
  const valley = Math.max(0, 0.9 - (z - edge) * 0.18) + 0.35 * Math.sin(x * 0.9 + z * 0.7) * Math.sin(z * 1.3) + bump * 0.6;
  const cliff = 1 - smoothstep(edge - 0.25, edge + 0.45, z);
  const h = valley + (plateau - valley) * cliff;
  // Fall to the rim so the land sits on its base like a cut block.
  const d = Math.hypot(x, z);
  return Math.max(0, h) * (1 - smoothstep(RIM - 1.1, RIM, d));
}

function Terrain() {
  const ref = useRef<THREE.Mesh>(null);
  const state = useSceneState();
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(RIM * 2, RIM * 2, 80, 80);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let z = pos.getZ(i);
      const d = Math.hypot(x, z);
      if (d > RIM) {
        x = (x / d) * RIM;
        z = (z / d) * RIM;
      }
      pos.setXYZ(i, x, simienHeight(x, z), z);
    }
    g.computeVertexNormals();
    // Colour by height and steepness: green meadow, grey-green heath, bare basalt on the cliffs.
    const normals = g.attributes.normal as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const rock = new THREE.Color('#7a6858');
    const heath = new THREE.Color('#7f9455');
    const meadow = new THREE.Color('#93a95b');
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const steep = 1 - normals.getY(i);
      c.copy(pos.getY(i) > 3.2 ? heath : meadow).lerp(rock, smoothstep(0.18, 0.42, steep));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);
  const material = useMemo(() => withGrain(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 0.22), []);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const v = state.current.reduced ? 1 : smoothstep(0, 0.55, state.current.build);
    m.scale.set(1, 0.18 + 0.82 * v, 1);
  });
  return <mesh ref={ref} geometry={geometry} material={material} castShadow receiveShadow />;
}

function Walia({ position, turn }: { position: Vec3; turn: number }) {
  const coat = '#87674a';
  return (
    <group position={position} rotation={[0, turn, 0]} scale={0.55}>
      <Box size={[0.95, 0.42, 0.36]} position={[0, 0.78, 0]} color={coat} />
      <Box size={[0.8, 0.12, 0.3]} position={[0, 0.55, 0]} color="#d3c2a4" />
      {[-0.34, 0.34].map((x) =>
        [-0.12, 0.12].map((z) => <Box key={`${x}${z}`} size={[0.08, 0.6, 0.08]} position={[x, 0.3, z]} color="#5e4632" />),
      )}
      <Box size={[0.2, 0.42, 0.22]} position={[0.5, 1.05, 0]} rotation={[0, 0, -0.5]} color={coat} />
      <Box size={[0.34, 0.18, 0.18]} position={[0.72, 1.26, 0]} rotation={[0, 0, -0.25]} color={coat} />
      {/* The walia's great swept-back horns. */}
      {[-0.06, 0.06].map((z) => (
        <group key={z} position={[0.62, 1.36, z]}>
          <Box size={[0.06, 0.4, 0.06]} position={[-0.08, 0.18, 0]} rotation={[0, 0, 0.5]} color="#4a3a2a" />
          <Box size={[0.05, 0.36, 0.05]} position={[-0.3, 0.42, 0]} rotation={[0, 0, 1.2]} color="#4a3a2a" />
        </group>
      ))}
    </group>
  );
}

export function Simien() {
  const trees = useMemo(() => {
    const rand = seeded(11);
    const out: Vec3[] = [];
    while (out.length < 14) {
      const x = (rand() - 0.5) * 14;
      const z = cliffEdge(x) + 1.4 + rand() * 6;
      if (Math.hypot(x, z) < RIM - 1.4) out.push([x, simienHeight(x, z), z]);
    }
    return out;
  }, []);
  const edgeX = 2.4;
  const edgeZ = cliffEdge(edgeX) - 0.7;
  return (
    <>
      <Base top="#8ea55a" />
      <Horizon seed={13} color="#7f8c88" height={9} from={30} to={54} count={34} />
      <Terrain />
      <Piece at={0.38} span={0.12} rise={3}>
        {/* Basalt pinnacles standing in front of the escarpment. */}
        <Cylinder radius={0.55} top={0.12} height={3.4} position={[-1.2, 1.4, cliffEdge(-1.2) + 2.1]} color="#76655a" segments={7} />
        <Cylinder radius={0.4} top={0.08} height={2.4} position={[0.1, 1.0, cliffEdge(0.1) + 2.6]} color="#6f6055" segments={6} />
      </Piece>
      {trees.map((p, i) => (
        <Piece key={i} at={0.55 + (i % 5) * 0.04} rise={1.2}>
          <Tree position={p} scale={0.5 + (i % 3) * 0.15} color="#56703c" />
        </Piece>
      ))}
      <Piece at={0.82} span={0.1} rise={0.8}>
        <Walia position={[edgeX, simienHeight(edgeX, edgeZ), edgeZ]} turn={-0.4} />
      </Piece>
    </>
  );
}

/* ----------------------------------------------------------------- Gondar */

const BASALT = '#8a7058';
const BASALT_LIGHT = '#9a7f66';

function Crenels({ width, depth, y, step = 0.42 }: { width: number; depth: number; y: number; step?: number }) {
  const blocks: Vec3[] = [];
  for (let x = -width / 2 + 0.12; x <= width / 2; x += step) {
    blocks.push([x, y, depth / 2 - 0.08], [x, y, -depth / 2 + 0.08]);
  }
  for (let z = -depth / 2 + 0.12 + step; z < depth / 2 - step / 2; z += step) {
    blocks.push([width / 2 - 0.08, y, z], [-width / 2 + 0.08, y, z]);
  }
  return (
    <>
      {blocks.map((p, i) => (
        <Box key={i} size={[0.2, 0.26, 0.2]} position={p} color={BASALT_LIGHT} />
      ))}
    </>
  );
}

function Windows({ width, depth, y, count }: { width: number; depth: number; y: number; count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const x = -width / 2 + ((i + 0.5) * width) / count;
        return (
          <React.Fragment key={i}>
            <Box size={[0.3, 0.5, 0.04]} position={[x, y, depth / 2 + 0.01]} color={DARK} cast={false} />
            <Cylinder radius={0.15} height={0.04} position={[x, y + 0.25, depth / 2 + 0.01]} rotation={[Math.PI / 2, 0, 0]} color={DARK} segments={8} cast={false} />
          </React.Fragment>
        );
      })}
    </>
  );
}

function RoundTower({ position, height, at }: { position: Vec3; height: number; at: number }) {
  return (
    <Piece at={at} rise={2} position={position}>
      <Cylinder radius={0.62} height={height} position={[0, height / 2, 0]} color={BASALT} segments={14} />
      <Cylinder radius={0.7} height={0.14} position={[0, height, 0]} color={BASALT_LIGHT} segments={14} />
      <Sphere radius={0.62} half position={[0, height + 0.07, 0]} color="#9b6f4f" detail={1} />
    </Piece>
  );
}

const GONDAR_GATE = 13;
const GATE_ANGLE = (GONDAR_GATE / 18) * Math.PI * 2;

export function Gondar() {
  const segments = 18;
  const ring = 7.6;
  return (
    <>
      <Base top="#7f8c4b" />
      <Horizon seed={17} color="#87927a" height={4} from={30} to={52} count={32} />
      <Scatter seed={7} count={18} radius={9} keepOut={7.9} colors={['#6f7d40', '#8a8f55']} />
      {/* The enclosure wall, with its gate at the front. */}
      {Array.from({ length: segments }, (_, i) => {
        if (i === GONDAR_GATE) return null;
        const a = (i / segments) * Math.PI * 2;
        const len = 2 * ring * Math.sin(Math.PI / segments) + 0.05;
        return (
          <Piece key={i} at={0.02 + i * 0.008} rise={1.2} position={[Math.sin(a) * ring, 0, Math.cos(a) * ring]} rotation={[0, a, 0]}>
            <Box size={[len, 1.1, 0.4]} position={[0, 0.55, 0]} color={BASALT} />
            <Box size={[0.2, 0.24, 0.42]} position={[-len / 4, 1.2, 0]} color={BASALT_LIGHT} />
            <Box size={[0.2, 0.24, 0.42]} position={[len / 4, 1.2, 0]} color={BASALT_LIGHT} />
          </Piece>
        );
      })}
      <Piece at={0.16} rise={1.5} position={[Math.sin(GATE_ANGLE) * ring, 0, Math.cos(GATE_ANGLE) * ring]} rotation={[0, GATE_ANGLE, 0]}>
        <Box size={[0.7, 2.0, 0.7]} position={[-1.0, 1.0, 0]} color={BASALT} />
        <Box size={[0.7, 2.0, 0.7]} position={[1.0, 1.0, 0]} color={BASALT} />
        <Box size={[2.7, 0.5, 0.6]} position={[0, 2.1, 0]} color={BASALT_LIGHT} />
      </Piece>
      {/* Fasilides' castle: two storeys, round corner towers with domes, and a tall keep. */}
      <group position={[0, 0, -0.8]}>
        <Piece at={0.22} rise={1.6}>
          <Box size={[4.6, 1.6, 3.0]} position={[0, 0.8, 0]} color={BASALT} />
          <Box size={[0.8, 1.1, 0.05]} position={[0, 0.55, 1.51]} color={DARK} cast={false} />
          <Windows width={4.6} depth={3.0} y={0.95} count={4} />
        </Piece>
        <Piece at={0.32} rise={1.4}>
          <Box size={[4.6, 1.4, 3.0]} position={[0, 2.3, 0]} color={BASALT_LIGHT} />
          <Box size={[4.7, 0.12, 3.1]} position={[0, 1.62, 0]} color={BASALT} />
          <Windows width={4.6} depth={3.0} y={2.3} count={5} />
        </Piece>
        <Piece at={0.42} rise={0.6}>
          <Crenels width={4.6} depth={3.0} y={3.12} />
        </Piece>
        <RoundTower position={[2.3, 0, 1.5]} height={3.7} at={0.46} />
        <RoundTower position={[-2.3, 0, 1.5]} height={3.7} at={0.5} />
        <RoundTower position={[2.3, 0, -1.5]} height={3.7} at={0.54} />
        <Piece at={0.6} rise={3} position={[-2.0, 0, -1.2]}>
          <Box size={[1.7, 5.8, 1.7]} position={[0, 2.9, 0]} color={BASALT} />
          <Box size={[0.26, 0.5, 0.04]} position={[0, 4.6, 0.86]} color={DARK} cast={false} />
          <Box size={[0.26, 0.5, 0.04]} position={[0, 3.6, 0.86]} color={DARK} cast={false} />
        </Piece>
        <Piece at={0.7} rise={0.6} position={[-2.0, 5.8, -1.2]}>
          <Crenels width={1.7} depth={1.7} y={0.13} step={0.4} />
          <Sphere radius={0.55} half position={[0, 0.02, 0]} color="#9b6f4f" />
        </Piece>
      </group>
      {/* A smaller hall beside it, as in the later palaces. */}
      <Piece at={0.78} rise={1.5} position={[3.8, 0, 3.0]} rotation={[0, -0.5, 0]}>
        <Box size={[2.2, 1.6, 1.6]} position={[0, 0.8, 0]} color={BASALT_LIGHT} />
        <Crenels width={2.2} depth={1.6} y={1.73} />
      </Piece>
      <Piece at={0.86}>
        <Tree position={[-5.0, 0, 3.6]} scale={1.1} color="#3f6a3a" />
        <Tree position={[-4.2, 0, 5.2]} scale={0.8} color="#3f6a3a" />
        <Tree position={[5.6, 0, -2.4]} scale={1.2} color="#3f6a3a" />
        <Tree position={[4.4, 0, -4.4]} scale={0.9} color="#3f6a3a" />
      </Piece>
    </>
  );
}

/* --------------------------------------------------------------- Lake Tana */

function Water() {
  const ref = useRef<THREE.Mesh>(null);
  const state = useSceneState();
  const geometry = useMemo(() => {
    const g = new THREE.RingGeometry(0.05, 30, 96, 24);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0.12, 0);
    return g;
  }, []);
  const base = useMemo(() => Float32Array.from((geometry.attributes.position as THREE.BufferAttribute).array), [geometry]);
  // Calm water that mirrors the sky.
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2f6f86', roughness: 0.12, metalness: 0.35, envMapIntensity: 1.2 }), []);
  useFrame(() => {
    if (state.current.reduced) return;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const t = state.current.time;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const z = base[i * 3 + 2];
      pos.setY(i, 0.12 + 0.04 * Math.sin(x * 1.3 + t * 1.1) * Math.cos(z * 1.1 + t * 0.8));
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });
  return <mesh ref={ref} geometry={geometry} material={material} receiveShadow />;
}

function Papyrus({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      {[-0.12, 0, 0.14].map((dx, i) => (
        <group key={i} position={[dx, 0, (i - 1) * 0.08]} rotation={[0, 0, dx * 1.5]}>
          <Cylinder radius={0.025} height={1.1 + i * 0.15} position={[0, 0.55 + i * 0.07, 0]} color="#5f7f34" segments={5} />
          <Cylinder radius={0.2} top={0.02} height={0.24} position={[0, 1.15 + i * 0.15, 0]} rotation={[Math.PI, 0, 0]} color="#7a9a3c" segments={7} />
        </group>
      ))}
    </group>
  );
}

/** A fisher's tankwa circling `center`, away from the visitor's own route. */
function Tankwa({ radius, speed, phase, center = [0, 0, 0] }: { radius: number; speed: number; phase: number; center?: Vec3 }) {
  const ref = useRef<THREE.Group>(null);
  const state = useSceneState();
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const a = phase + (state.current.reduced ? 0 : state.current.time * speed);
    g.position.set(center[0] + Math.sin(a) * radius, 0.1 + 0.03 * Math.sin(state.current.time * 2 + phase), center[2] + Math.cos(a) * radius);
    g.rotation.y = a + Math.PI / 2;
  });
  return (
    <group ref={ref}>
      {/* A hull of bundled papyrus with raised ends. */}
      <Sphere radius={1} scale={[0.95, 0.15, 0.22]} position={[0, 0.06, 0]} color="#b9a15a" detail={1} />
      <Cylinder radius={0.07} top={0.03} height={0.35} position={[0.92, 0.18, 0]} rotation={[0, 0, -0.9]} color="#b9a15a" segments={5} />
      <Cylinder radius={0.07} top={0.03} height={0.3} position={[-0.92, 0.16, 0]} rotation={[0, 0, 0.9]} color="#b9a15a" segments={5} />
      <Cylinder radius={0.1} height={0.45} position={[0.1, 0.38, 0]} color="#e8e0d0" segments={6} />
      <Sphere radius={0.1} position={[0.1, 0.68, 0]} color="#5a3a26" detail={0} />
      <Box size={[0.03, 1.4, 0.03]} position={[0.3, 0.55, 0.1]} rotation={[0.3, 0, -0.5]} color="#6b4a2f" />
    </group>
  );
}

export function Tana() {
  return (
    <>
      <Base top="#6d8a4a" />
      <Horizon seed={23} color="#5f7f4c" height={3.5} from={34} to={52} />
      <Water />
      <Piece at={0.08} span={0.14} rise={1.6} grow={0.6} position={[-1.8, -0.35, -1.6]}>
        <Sphere radius={1} scale={[3.4, 1.35, 2.7]} color="#5f8a3d" detail={2} />
      </Piece>
      <Piece at={0.2} span={0.12} rise={1.4} grow={0.6} position={[3.6, -0.3, -3.6]}>
        <Sphere radius={1} scale={[2.0, 1.0, 1.6]} color="#668f40" detail={2} />
      </Piece>
      <Piece at={0.28} span={0.12} rise={1.2} grow={0.6} position={[4.4, -0.25, 2.9]}>
        <Sphere radius={1} scale={[1.2, 0.7, 1.0]} color="#6f9443" detail={1} />
      </Piece>
      <Piece at={0.36}>
        <Tree position={[-3.6, 0.3, -2.2]} scale={0.9} color="#3e6a35" />
        <Tree position={[-0.4, 0.4, -2.8]} scale={1.0} color="#3e6a35" />
        <Tree position={[-3.0, 0.4, -0.4]} scale={0.8} color="#3e6a35" />
        <Tree position={[3.2, 0.5, -3.9]} scale={0.8} color="#3e6a35" />
        <Tree position={[4.1, 0.6, -3.0]} scale={0.7} color="#3e6a35" />
      </Piece>
      {/* An island monastery: a round church under a thatched cone. */}
      <group position={[-1.6, 0.86, -1.4]}>
        <Piece at={0.46} rise={1.4}>
          <Cylinder radius={1.35} height={0.55} position={[0, 0.27, 0]} color="#b19670" segments={16} />
        </Piece>
        <Piece at={0.54} rise={1.4}>
          <Cylinder radius={0.92} height={1.2} position={[0, 0.6, 0]} color="#ddd2bc" segments={16} />
          <Box size={[0.35, 0.6, 0.05]} position={[0, 0.3, 0.93]} color={DARK} cast={false} />
        </Piece>
        <Piece at={0.62} rise={1.2}>
          <Cylinder radius={1.6} top={0} height={1.5} position={[0, 1.6, 0]} color="#8d6d3a" segments={16} />
        </Piece>
        <Piece at={0.7} rise={0.6}>
          <Box size={[0.05, 0.6, 0.05]} position={[0, 2.6, 0]} color="#d6b24c" />
          <Box size={[0.34, 0.05, 0.05]} position={[0, 2.72, 0]} color="#d6b24c" />
        </Piece>
      </group>
      <Piece at={0.4}>
        <Papyrus position={[-5.0, 0, 0.6]} />
        <Papyrus position={[-4.2, 0, 1.6]} />
        <Papyrus position={[1.4, 0, 0.2]} />
        <Papyrus position={[2.6, 0, -2.2]} />
        <Papyrus position={[5.8, 0, 1.8]} />
      </Piece>
      <Piece at={0.78} span={0.1} rise={0.4}>
        <Tankwa radius={3} speed={0.12} phase={0.4} center={[1.5, 0, -6]} />
      </Piece>
      <Piece at={0.86} span={0.1} rise={0.4}>
        <Tankwa radius={2} speed={-0.15} phase={2.5} center={[-7, 0, -3.5]} />
      </Piece>
    </>
  );
}

/* --------------------------------------------------------------- Lalibela */

const TUFF = '#a0604a';
const TUFF_LIGHT = '#bf7a5e';
const PIT = 3.6;
const DEPTH = 3;

function RockWithPit() {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, RIM, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.moveTo(-PIT, -PIT);
    hole.lineTo(-PIT, PIT);
    hole.lineTo(PIT, PIT);
    hole.lineTo(PIT, -PIT);
    hole.lineTo(-PIT, -PIT);
    shape.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 48 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -DEPTH, 0);
    return g;
  }, []);
  return <mesh geometry={geometry} material={mat(TUFF)} castShadow receiveShadow />;
}

/** The rock still to be cut away: it sinks as the passage is typed, leaving the church. */
function UncutRock() {
  const ref = useRef<THREE.Mesh>(null);
  const state = useSceneState();
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const v = state.current.reduced ? 1 : smoothstep(0.02, 0.8, state.current.build);
    const h = DEPTH * (1 - v);
    m.visible = h > 0.01;
    m.scale.set(PIT * 2 - 0.02, Math.max(0.001, h), PIT * 2 - 0.02);
    m.position.set(0, -DEPTH + h / 2 + 0.001, 0);
  });
  return (
    <mesh ref={ref} material={mat(TUFF_LIGHT)} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
    </mesh>
  );
}

function CrossLayer({ arm, width, height, y, color }: { arm: number; width: number; height: number; y: number; color: string }) {
  return (
    <>
      <Box size={[arm, height, width]} position={[0, y, 0]} color={color} />
      <Box size={[width, height, arm]} position={[0, y, 0]} color={color} />
    </>
  );
}

function ChurchWindows({ y, wide }: { y: number; wide: boolean }) {
  const faces: { p: Vec3; r: number }[] = [
    { p: [0, y, 2.61], r: 0 },
    { p: [0, y, -2.61], r: 0 },
    { p: [2.61, y, 0], r: Math.PI / 2 },
    { p: [-2.61, y, 0], r: Math.PI / 2 },
  ];
  return (
    <>
      {faces.map(({ p, r }, i) =>
        [-0.45, 0.45].map((dx) => (
          <Box
            key={`${i}${dx}`}
            size={[wide ? 0.34 : 0.26, wide ? 0.5 : 0.36, 0.05]}
            position={[p[0] + (r ? 0 : dx), p[1], p[2] + (r ? dx : 0)]}
            rotation={[0, r, 0]}
            color={DARK}
            cast={false}
          />
        )),
      )}
    </>
  );
}

/** The rock-cut stair down the side of the trench. */
export const STAIR_TOP_X = -3.35;
export const STAIR_BOTTOM_X = -1.2;
export const STAIR_Z = 3.27;
function Stairs() {
  const steps = 9;
  const run = (STAIR_BOTTOM_X - STAIR_TOP_X) / steps;
  return (
    <>
      {Array.from({ length: steps }, (_, i) => {
        const top = -((i + 1) * DEPTH) / (steps + 1);
        const h = DEPTH + top;
        return <Box key={i} size={[run + 0.01, h, 0.56]} position={[STAIR_TOP_X + run * (i + 0.5), -DEPTH + h / 2, STAIR_Z]} color="#97594a" />;
      })}
    </>
  );
}

/** The dim nave inside Bete Giyorgis, lit by candles at the sanctuary. */
function Nave() {
  const wall = useMemo(() => withGrain(new THREE.MeshStandardMaterial({ color: '#6f3f30', side: THREE.BackSide, roughness: 1 }), 0.25), []);
  return (
    <group position={[0, -DEPTH + 0.3, 0]}>
      <mesh material={wall} position={[0, 1.15, 0]} scale={[1.6, 2.3, 4.9]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {/* The sanctuary curtain and candles at the far end. */}
      <Box size={[1.2, 1.3, 0.05]} position={[0, 0.75, -2.2]} color="#8e2b2b" cast={false} />
      <Box size={[1.3, 0.12, 0.08]} position={[0, 1.45, -2.2]} color="#c9a447" cast={false} />
      {[-0.45, 0.45].map((x) => (
        <group key={x} position={[x, 0, -1.9]}>
          <Cylinder radius={0.03} height={0.5} position={[0, 0.25, 0]} color="#c9a447" segments={6} cast={false} />
          <Sphere radius={0.035} position={[0, 0.54, 0]} color="#ffd27a" material={mat('#ffd27a', { emissive: '#ffb347' })} detail={0} cast={false} />
        </group>
      ))}
      <pointLight position={[0, 0.9, -1.6]} color="#ffb36b" intensity={2.4} distance={4.5} decay={2} />
      <Box size={[1.5, 0.02, 4.8]} position={[0, 0.01, 0]} color="#7a4a36" cast={false} />
    </group>
  );
}

export function Lalibela() {
  const floor = -DEPTH;
  return (
    <>
      <RockWithPit />
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat('#8f8b52')} receiveShadow>
        <ringGeometry args={[RIM - 0.02, 70, 64, 1]} />
      </mesh>
      <Horizon seed={59} color="#9a8a7c" height={6} from={30} to={54} count={32} />
      <Stairs />
      <Nave />
      <Box size={[PIT * 2, 0.1, PIT * 2]} position={[0, floor - 0.05, 0]} color="#8f5644" cast={false} />
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat('#8f8b52')} receiveShadow>
        <ringGeometry args={[5.4, RIM - 0.02, 48, 1]} />
      </mesh>
      <Scatter seed={19} count={20} radius={9} keepOut={5.6} colors={['#7c7a48', '#94603f']} />
      {/* Bete Giyorgis: a stepped cross cut down into the rock, its roof level with the ground. */}
      <group position={[0, floor, 0]}>
        <CrossLayer arm={5.9} width={2.5} height={0.3} y={0.15} color="#94584a" />
        <CrossLayer arm={5.2} width={1.9} height={2.6} y={1.6} color={TUFF_LIGHT} />
        <CrossLayer arm={4.4} width={2.5} height={2.6} y={1.6} color={TUFF_LIGHT} />
        <ChurchWindows y={1.05} wide={false} />
        <ChurchWindows y={2.15} wide />
        <Box size={[0.6, 1.0, 0.05]} position={[0, 0.8, 2.62]} color={DARK} cast={false} />
        {/* Three nested crosses carved on the roof. */}
        <CrossLayer arm={4.0} width={1.0} height={0.1} y={2.95} color="#b67a62" />
        <CrossLayer arm={3.0} width={0.6} height={0.1} y={3.05} color={TUFF_LIGHT} />
        <CrossLayer arm={1.9} width={0.3} height={0.1} y={3.15} color="#c08670" />
      </group>
      <UncutRock />
      <Piece at={0.88}>
        <Tree position={[6.4, 0, 3.4]} scale={1.1} color="#5a7a3a" />
        <Tree position={[-6.6, 0, -2.6]} scale={0.9} color="#5a7a3a" />
        <Tree position={[-5.8, 0, 4.4]} scale={1.0} color="#5a7a3a" />
      </Piece>
    </>
  );
}

/* ------------------------------------------------------------------ Harar */

/** The alley a visitor walks, from the south gate to the mosque. Houses keep clear of it. */
export const HARAR_ALLEY: Vec3[] = [
  [0, 0, 13],
  [0, 0, 9],
  [0, 0, 7.3],
  [0.7, 0, 5.9],
  [-0.5, 0, 4.9],
  [0.3, 0, 4.1],
  [0, 0, 3.5],
];

export function distanceToPath(p: Vec3, path: Vec3[]): number {
  let best = Infinity;
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, , az] = path[i];
    const [bx, , bz] = path[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[2] - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(p[0] - (ax + t * dx), p[2] - (az + t * dz)));
  }
  return best;
}

const HOUSE_COLORS = ['#eee5d3', '#e8dac0', '#d9e2d6', '#e5cdb9', '#cdd9e3', '#efe9dd'];
const GATES = new Set([0, 6, 11, 17, 22]);

export function Harar() {
  const segments = 28;
  const ring = 7.3;
  const houses = useMemo(() => {
    const rand = seeded(29);
    const out: { p: Vec3; s: Vec3; c: string; turn: number; at: number }[] = [];
    let tries = 0;
    while (out.length < 46 && tries < 2000) {
      tries++;
      const a = rand() * Math.PI * 2;
      const d = 1.9 + Math.sqrt(rand()) * 4.4;
      const p: Vec3 = [Math.sin(a) * d, 0, Math.cos(a) * d];
      if (out.some((h) => Math.hypot(h.p[0] - p[0], h.p[2] - p[2]) < 1.05)) continue;
      if (distanceToPath(p, HARAR_ALLEY) < 0.95) continue;
      const s: Vec3 = [0.75 + rand() * 0.45, 0.55 + rand() * 0.4, 0.7 + rand() * 0.45];
      out.push({ p, s, c: HOUSE_COLORS[Math.floor(rand() * HOUSE_COLORS.length)], turn: a + (rand() - 0.5) * 0.3, at: 0.4 + ((6.3 - d) / 4.4) * 0.34 + rand() * 0.04 });
    }
    return out;
  }, []);
  return (
    <>
      <Base top="#b39b6e" />
      <Horizon seed={37} color="#9a9780" height={4.5} from={30} to={52} count={32} />
      <Scatter seed={31} count={16} radius={9.2} keepOut={7.8} colors={['#8f8a55', '#a5946a']} />
      {/* The Jugol wall and its five historic gates. */}
      {Array.from({ length: segments }, (_, i) => {
        const a = (i / segments) * Math.PI * 2;
        const len = 2 * ring * Math.sin(Math.PI / segments) + 0.05;
        const gate = GATES.has(i);
        return (
          <Piece key={i} at={0.02 + i * 0.012} rise={1.3} position={[Math.sin(a) * ring, 0, Math.cos(a) * ring]} rotation={[0, a, 0]}>
            {gate ? (
              <>
                <Box size={[0.55, 1.7, 0.6]} position={[-0.6, 0.85, 0]} color="#c4ad84" />
                <Box size={[0.55, 1.7, 0.6]} position={[0.6, 0.85, 0]} color="#c4ad84" />
                <Box size={[1.8, 0.45, 0.6]} position={[0, 1.55, 0]} color="#cfb98f" />
              </>
            ) : (
              <>
                <Box size={[len, 1.15, 0.42]} position={[0, 0.57, 0]} color="#c9b48b" />
                <Box size={[0.28, 1.3, 0.55]} position={[len / 2 - 0.1, 0.65, 0]} color="#bfa87e" />
              </>
            )}
          </Piece>
        );
      })}
      {houses.map((h, i) => (
        <Piece key={i} at={h.at} rise={1} position={h.p} rotation={[0, h.turn, 0]}>
          <Box size={h.s} position={[0, h.s[1] / 2, 0]} color={h.c} />
          <Box size={[h.s[0] + 0.06, 0.08, h.s[2] + 0.06]} position={[0, h.s[1] + 0.02, 0]} color="#b7a487" />
          <Box size={[0.18, 0.34, 0.04]} position={[0, 0.17, h.s[2] / 2 + 0.01]} color="#3f6f73" cast={false} />
        </Piece>
      ))}
      {/* The Jami mosque with its two minarets and green dome. */}
      <Piece at={0.78} rise={1.4}>
        <Box size={[2.4, 1.3, 1.8]} position={[0, 0.65, 0]} color="#f3efe6" />
        <Sphere radius={0.62} half position={[0, 1.3, 0]} color="#3f8f5a" />
      </Piece>
      {[-1.3, 1.3].map((x, i) => (
        <Piece key={x} at={0.84 + i * 0.04} rise={3}>
          <Cylinder radius={0.24} height={3.0} position={[x, 1.5, 0.9]} color="#f3efe6" segments={10} />
          <Cylinder radius={0.36} height={0.12} position={[x, 2.55, 0.9]} color="#e2dccf" segments={10} />
          <Cylinder radius={0.22} top={0} height={0.55} position={[x, 3.27, 0.9]} color="#3f8f5a" segments={10} />
        </Piece>
      ))}
      <Piece at={0.92}>
        <Tree position={[2.6, 0, -1.4]} scale={0.6} color="#4f7a3a" />
        <Tree position={[-3.2, 0, 2.2]} scale={0.55} color="#4f7a3a" />
      </Piece>
    </>
  );
}

/* ------------------------------------------------------------------- Tiya */

function CarvedStela({ height, sword }: { height: number; sword: boolean }) {
  const stone = '#8b847a';
  const cut = '#5a544c';
  return (
    <group>
      <Box size={[0.6, height, 0.18]} position={[0, height / 2, 0]} color={stone} />
      <Cylinder radius={0.3} height={0.18} position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]} color={stone} segments={10} />
      {sword ? (
        <>
          <Box size={[0.05, height * 0.5, 0.02]} position={[0, height * 0.5, 0.1]} color={cut} cast={false} />
          <Box size={[0.24, 0.04, 0.02]} position={[0, height * 0.24, 0.1]} color={cut} cast={false} />
          <Box size={[0.07, 0.12, 0.02]} position={[0, height * 0.17, 0.1]} color={cut} cast={false} />
        </>
      ) : (
        [0.62, 0.42].map((t) => <Cylinder key={t} radius={0.08} height={0.02} position={[0, height * t, 0.1]} rotation={[Math.PI / 2, 0, 0]} color={cut} segments={10} cast={false} />)
      )}
    </group>
  );
}

function Enset({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <Cylinder radius={0.2} top={0.12} height={1.1} position={[0, 0.55, 0]} color="#7d8a44" segments={7} />
      {[0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4].map((a, i) => (
        <group key={a} position={[0, 1.0, 0]} rotation={[0, a, 0]}>
          <Sphere radius={1} scale={[0.32, 1.0, 0.05]} position={[0, 0.75, 0.42]} rotation={[0.75 + (i % 2) * 0.25, 0, 0]} color={i % 2 ? '#6f9a3f' : '#5f8a36'} detail={1} />
        </group>
      ))}
    </group>
  );
}

export function Tiya() {
  const stones = useMemo(() => {
    const rand = seeded(41);
    const out: { p: Vec3; h: number; sword: boolean; lean: number; turn: number }[] = [];
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 7; i++) {
        out.push({
          p: [(i - 3) * 1.3 + row * 0.45 + (rand() - 0.5) * 0.3, 0, 2.2 - row * 2.2 + (rand() - 0.5) * 0.4],
          h: 1.3 + rand() * 1.1,
          sword: rand() > 0.3,
          lean: (rand() - 0.5) * 0.12,
          turn: (rand() - 0.5) * 0.25,
        });
      }
    }
    return out;
  }, []);
  return (
    <>
      <Base top="#7f9449" />
      <Horizon seed={47} color="#84927a" height={3.5} from={30} to={52} count={32} />
      <Scatter seed={43} count={24} radius={9} keepOut={5.2} colors={['#71853f', '#8d9a52']} />
      {stones.map((s, i) => (
        <Piece key={i} at={0.03 + i * 0.036} span={0.08} rise={s.h + 0.2} grow={0.9} position={s.p} rotation={[s.lean, s.turn, 0]}>
          <CarvedStela height={s.h} sword={s.sword} />
        </Piece>
      ))}
      <Piece at={0.84}>
        <Enset position={[-6.0, 0, -3.6]} scale={1.2} />
        <Enset position={[-4.6, 0, -5.4]} />
        <Enset position={[5.4, 0, -4.6]} scale={1.1} />
        <Enset position={[6.6, 0, -2.4]} scale={0.9} />
        <Acacia position={[-6.4, 0, 3.4]} scale={1.2} />
        <Acacia position={[6.0, 0, 3.8]} />
      </Piece>
    </>
  );
}

/* ------------------------------------------------------------------ Konso */

function Hut({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <Cylinder radius={0.36} height={0.42} position={[0, 0.21, 0]} color="#a27b52" segments={10} />
      <Cylinder radius={0.52} top={0} height={0.6} position={[0, 0.72, 0]} color="#8f6e3c" segments={10} />
      <Sphere radius={0.07} position={[0, 1.04, 0]} color="#6b4a2f" detail={0} />
    </group>
  );
}

function Waka({ position, small = false }: { position: Vec3; small?: boolean }) {
  const s = small ? 0.8 : 1;
  const wood = '#5b3e29';
  return (
    <group position={position} scale={s}>
      <Box size={[0.2, 0.6, 0.13]} position={[0, 0.3, 0]} color={wood} />
      <Box size={[0.17, 0.2, 0.15]} position={[0, 0.71, 0]} color={wood} />
      <Box size={[0.13, 0.04, 0.02]} position={[0, 0.74, 0.08]} color="#e9e2d2" cast={false} />
      <Box size={[0.22, 0.05, 0.15]} position={[0, 0.5, 0]} color="#3f2b1d" />
    </group>
  );
}

export function Konso() {
  const tiers = 7;
  const step = 0.55;
  const radius = (i: number) => 9.0 - i * 1.0;
  const topY = tiers * step;
  return (
    <>
      <Base top="#9a8a5c" />
      <Horizon seed={53} color="#959380" height={4.5} from={30} to={54} count={32} />
      {Array.from({ length: tiers }, (_, i) => (
        <Piece key={i} at={0.03 + i * 0.07} span={0.09} rise={0.9} grow={0.97}>
          <Cylinder radius={radius(i)} height={step} position={[0, i * step + step / 2, 0]} color={i % 2 ? '#8c7e6b' : '#857761'} segments={40} />
          <Cylinder radius={radius(i) - 0.06} height={0.05} position={[0, (i + 1) * step + 0.02, 0]} color={i % 2 ? '#a39a52' : '#7f9a45'} segments={40} cast={false} />
        </Piece>
      ))}
      {/* A walled town on the hilltop. */}
      <group position={[0, topY + 0.05, 0]}>
        <Piece at={0.55} rise={0.8}>
          {Array.from({ length: 22 }, (_, i) => {
            const a = (i / 22) * Math.PI * 2;
            return i === 0 ? null : <Box key={i} size={[0.6, 0.38, 0.18]} position={[Math.sin(a) * 1.85, 0.19, Math.cos(a) * 1.85]} rotation={[0, a, 0]} color="#7d705e" />;
          })}
        </Piece>
        {(
          [
            [0.7, 0, 0.6],
            [-0.8, 0, 0.5],
            [0.3, 0, -0.9],
            [-0.6, 0, -0.8],
            [1.2, 0, -0.3],
          ] as Vec3[]
        ).map((p, i) => (
          <Piece key={i} at={0.62 + i * 0.03} rise={1}>
            <Hut position={p} scale={0.9 + (i % 2) * 0.15} />
          </Piece>
        ))}
        {/* Generation poles in the town square. */}
        <Piece at={0.78} rise={1.5}>
          {[-0.15, 0, 0.15, 0.08].map((x, i) => (
            <Box key={i} size={[0.05, 1.3 + i * 0.12, 0.05]} position={[x - 0.3, 0.65 + i * 0.06, 0.05 * i]} rotation={[0, 0, x * 0.4]} color="#6b4a2f" />
          ))}
        </Piece>
      </group>
      {/* Waka statues on a lower terrace, facing out. */}
      <Piece at={0.86} rise={1}>
        {[-0.75, -0.25, 0.25, 0.75].map((x, i) => (
          <Waka key={x} position={[x, 2 * step, radius(2) + 0.45]} small={i % 2 === 1} />
        ))}
      </Piece>
      <Piece at={0.92}>
        <Acacia position={[-6.2, step, 4.6]} scale={1.1} />
        <Acacia position={[6.4, step, -4.2]} />
        <Acacia position={[4.2, 3 * step, 3.2]} scale={0.8} />
      </Piece>
    </>
  );
}

export const MODELS: Record<HeritageSiteId, () => React.ReactElement> = {
  aksum: Aksum,
  simien: Simien,
  gondar: Gondar,
  tana: Tana,
  lalibela: Lalibela,
  harar: Harar,
  tiya: Tiya,
  konso: Konso,
};

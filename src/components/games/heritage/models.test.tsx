import React from 'react';
import { describe, expect, it } from 'vitest';
import ReactThreeTestRenderer from '@react-three/test-renderer';
import * as THREE from 'three';
import { SceneContext, type SceneState } from './kit';
import { MODELS } from './models';

/** Mounts a place in the three.js test renderer and counts what is visible. */
async function build(id: keyof typeof MODELS, progress: number, reduced = false) {
  const state = { current: { target: progress, shown: progress, done: progress >= 1, reduced, time: 1 } as SceneState };
  const Model = MODELS[id];
  const renderer = await ReactThreeTestRenderer.create(
    <SceneContext.Provider value={state}>
      <Model />
    </SceneContext.Provider>,
  );
  await renderer.advanceFrames(2, 0.016);
  const scene = renderer.scene.instance as unknown as THREE.Scene;
  scene.updateMatrixWorld(true);
  let visible = 0;
  let broken = 0;
  const box = new THREE.Box3();
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    let p: THREE.Object3D | null = mesh;
    while (p) {
      if (!p.visible) return;
      p = p.parent;
    }
    visible++;
    const e = mesh.matrixWorld.elements;
    if (e.some((v) => !Number.isFinite(v))) broken++;
    box.expandByObject(mesh);
  });
  await renderer.unmount();
  return { visible, broken, box };
}

describe('heritage 3D places', () => {
  for (const id of Object.keys(MODELS) as (keyof typeof MODELS)[]) {
    it(`${id} builds up as the passage is typed and stays on its base`, async () => {
      const start = await build(id, 0);
      const middle = await build(id, 0.5);
      const end = await build(id, 1);
      expect(end.broken).toBe(0);
      expect(end.visible).toBeGreaterThan(20);
      expect(middle.visible).toBeGreaterThanOrEqual(start.visible);
      expect(end.visible).toBeGreaterThanOrEqual(middle.visible);
      // Everything fits on the round base, about 19.5 units across.
      expect(end.box.max.x - end.box.min.x).toBeLessThan(21);
      expect(end.box.max.z - end.box.min.z).toBeLessThan(21);
      // With reduced motion the finished place is there from the start.
      const still = await build(id, 0, true);
      expect(still.visible).toBe(end.visible);
    });
  }
});

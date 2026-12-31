import type { HeritageSiteId } from '@/lib/games/heritage';
import type { Vec3 } from './kit';
import { HARAR_ALLEY, STAIR_BOTTOM_X, STAIR_TOP_X, STAIR_Z, simienHeight } from './models';

/**
 * The route a visitor takes through each place as they type. Each correctly typed
 * character moves them along it; a mistake holds them where they are until it is fixed.
 */

export interface Landmark {
  /** Share of the route where it comes into view and the visitor turns to look. */
  at: number;
  name: { am: string; en: string };
  /** Where its sign floats. */
  label: Vec3;
  /** What the visitor looks at as they pass. */
  look: Vec3;
}

export interface Walk {
  /** Eye height above the path. */
  eye: number;
  /** The route, in order. The y of each point is used unless `ground` gives the height. */
  points: Vec3[];
  /** Ground height under the visitor, for routes over hills and terraces. */
  ground?: (x: number, z: number) => number;
  landmarks: Landmark[];
  /** Travelling by boat: the bow of a tankwa shows in front of the visitor, and it rocks. */
  boat?: boolean;
}

/** Edge of the Simien cliffs at x (kept in step with the terrain in models.tsx). */
function cliffEdge(x: number) {
  return -0.4 + 1.1 * Math.sin(x * 0.55) + 0.5 * Math.sin(x * 1.7 + 1);
}

/** Height of the Konso terraces at a point: each ring is one step higher. */
export function konsoHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  if (r >= 9) return 0;
  const tier = Math.min(6, Math.floor(9 - r));
  return (tier + 1) * 0.55 + 0.05;
}

const WALIA: Vec3 = [2.4, 0, cliffEdge(2.4) - 0.7];

function konsoSpiral(): Vec3[] {
  const out: Vec3[] = [];
  const steps = 12;
  for (let k = 0; k <= steps; k++) {
    const theta = -0.35 * Math.PI + (k * 2.35 * Math.PI) / steps;
    const r = 11 - (k * 8.4) / steps;
    out.push([Math.sin(theta) * r, 0, Math.cos(theta) * r]);
  }
  out.push([0, 0, 1.4]);
  return out;
}

export const WALKS: Record<HeritageSiteId, Walk> = {
  aksum: {
    eye: 0.62,
    points: [
      [0, 0, 15],
      [2.6, 0, 8.5],
      [2.8, 0, 4.6],
      [1.4, 0, 2.6],
      [-1.2, 0, 2.4],
      [-3.4, 0, -0.6],
      [-3.0, 0, -3.3],
      [-0.6, 0, -3.9],
    ],
    landmarks: [
      { at: 0.24, name: { am: 'የአክሱም ሐውልቶች', en: 'The stelae of Aksum' }, label: [3.0, 3.3, 2.4], look: [1.2, 2.2, 0.8] },
      { at: 0.56, name: { am: 'ከቆሙት ትልቁ ሐውልት', en: 'The largest standing stela' }, label: [0, 8.4, 0], look: [0, 5.6, 0] },
      { at: 0.92, name: { am: 'የንጉሥ ኢዛና ጽሑፍ', en: "King Ezana's inscription" }, label: [1.0, 1.75, -3.2], look: [1.0, 0.65, -3.2] },
    ],
  },
  simien: {
    eye: 0.7,
    ground: simienHeight,
    points: [
      [0, 0, 9.2],
      [4.5, 0, 7.6],
      [7.6, 0, 5.0],
      [9.0, 0, 1.5],
      [9.1, 0, -1.8],
      [8.0, 0, -3.6],
      [6.0, 0, -3.2],
      [3.6, 0, cliffEdge(3.6) - 1.0],
      [1.0, 0, cliffEdge(1.0) - 1.3],
    ],
    landmarks: [
      { at: 0.16, name: { am: 'የሰሜን ገደሎች', en: 'The Simien escarpment' }, label: [0.5, 5.6, -0.6], look: [0.5, 3.0, -0.6] },
      { at: 0.8, name: { am: 'ራስ ዳሽን', en: 'Ras Dashen' }, label: [-3.2, 8.2, -5.6], look: [-3.2, 6.6, -5.6] },
      { at: 0.96, name: { am: 'ዋልያ', en: 'Walia ibex' }, label: [WALIA[0], simienHeight(WALIA[0], WALIA[2]) + 1.3, WALIA[2]], look: [WALIA[0], simienHeight(WALIA[0], WALIA[2]) + 0.55, WALIA[2]] },
    ],
  },
  gondar: {
    eye: 0.62,
    points: [
      [-15, 0, -2.6],
      [-10, 0, -1.8],
      [-7.5, 0, -1.3],
      [-5.0, 0, -0.4],
      [-3.6, 0, 2.4],
      [-1.0, 0, 3.6],
      [1.4, 0, 3.9],
      [0.4, 0, 3.9],
    ],
    landmarks: [
      { at: 0.26, name: { am: 'የፋሲል ግቢ በር', en: 'Gate of Fasil Ghebbi' }, label: [-7.5, 3.0, -1.3], look: [-7.5, 1.3, -1.3] },
      { at: 0.56, name: { am: 'የግቢው ቅጥር', en: 'The enclosure wall' }, label: [-4.9, 1.9, -5.8], look: [-4.9, 0.8, -5.8] },
      { at: 0.92, name: { am: 'የዐፄ ፋሲለደስ ቤተ መንግሥት', en: "Fasilides' castle" }, label: [0, 4.9, -0.8], look: [0, 2.6, -0.8] },
    ],
  },
  tana: {
    eye: 0.5,
    boat: true,
    points: [
      [9, 0.12, 9.5],
      [5.5, 0.12, 6.5],
      [2.2, 0.12, 4.6],
      [0.6, 0.12, 2.6],
      [-0.6, 0.12, 1.9],
      [-1.4, 0.12, 1.6],
    ],
    landmarks: [
      { at: 0.2, name: { am: 'ጣና ሐይቅ', en: 'Lake Tana' }, label: [1.2, 1.6, 0.4], look: [-0.6, 0.8, -1.4] },
      { at: 0.56, name: { am: 'የደሴት ገዳም', en: 'An island monastery' }, label: [-1.6, 4.0, -1.4], look: [-1.6, 1.9, -1.4] },
      { at: 0.9, name: { am: 'ደንገል', en: 'Papyrus reeds' }, label: [-4.2, 1.7, 1.6], look: [-4.2, 0.8, 1.6] },
    ],
  },
  lalibela: {
    eye: 0.6,
    points: [
      [0, 0, 10],
      [-1.8, 0, 6.2],
      [STAIR_TOP_X, 0, 4.4],
      [STAIR_TOP_X, -0.25, STAIR_Z],
      [(STAIR_TOP_X + STAIR_BOTTOM_X) / 2, -1.5, STAIR_Z],
      [STAIR_BOTTOM_X, -2.7, STAIR_Z],
      [-0.2, -2.7, STAIR_Z],
      [0, -2.7, 2.2],
      [0, -2.7, 0.2],
    ],
    landmarks: [
      { at: 0.2, name: { am: 'የጣሪያው መስቀሎች', en: 'The crosses on the roof' }, label: [0, 0.7, 0], look: [0, -0.2, 0] },
      { at: 0.66, name: { am: 'ቤተ ጊዮርጊስ', en: 'Bete Giyorgis' }, label: [0, -0.9, 2.8], look: [0, -2.2, 2.62] },
      { at: 0.95, name: { am: 'በቤተ ክርስቲያኑ ውስጥ', en: 'Inside the church' }, label: [0, -1.2, -1.9], look: [0, -2.1, -2.2] },
    ],
  },
  harar: {
    eye: 0.48,
    points: HARAR_ALLEY,
    landmarks: [
      { at: 0.24, name: { am: 'የሐረር በር', en: 'A gate of Harar' }, label: [0, 2.3, 7.3], look: [0, 1.0, 7.3] },
      { at: 0.6, name: { am: 'የጀጎል መንገዶች', en: 'The alleys of Jugol' }, label: [0.3, 1.5, 4.1], look: [0.2, 0.6, 3.6] },
      { at: 0.93, name: { am: 'የከተማው መስጊድ', en: 'The town mosque' }, label: [0, 4.0, 0.9], look: [0, 1.7, 0.6] },
    ],
  },
  tiya: {
    eye: 0.55,
    points: [
      [-9, 0, 3.5],
      [-6, 0, 1.1],
      [-2, 0, 1.1],
      [2, 0, 1.1],
      [5.6, 0, 0],
      [3, 0, -1.1],
      [-1, 0, -1.1],
      [-2.6, 0, -1.6],
    ],
    landmarks: [
      { at: 0.2, name: { am: 'የጥያ ሐውልቶች', en: 'The stelae of Tiya' }, label: [-2.6, 3.4, 2.2], look: [-1.2, 1.2, 2.2] },
      { at: 0.5, name: { am: 'የተቀረጹ ሰይፎች', en: 'Carved swords' }, label: [3.05, 2.9, 0], look: [3.05, 1.0, 0] },
      { at: 0.9, name: { am: 'እንሰት', en: 'Enset plants' }, label: [-6.0, 3.4, -3.6], look: [-6.0, 2.0, -3.6] },
    ],
  },
  konso: {
    eye: 0.6,
    ground: konsoHeight,
    points: konsoSpiral(),
    landmarks: [
      { at: 0.12, name: { am: 'ዋካ ሐውልቶች', en: 'Waka statues' }, label: [0, 2.4, 7.45], look: [0, 1.45, 7.45] },
      { at: 0.5, name: { am: 'የድንጋይ እርከኖች', en: 'Stone terraces' }, label: [-4.6, 2.9, -1.0], look: [-4.6, 1.9, -1.0] },
      { at: 0.93, name: { am: 'በቅጥር የተከበበ መንደር', en: 'The walled town' }, label: [0, 5.6, 0], look: [-0.3, 4.6, 0] },
    ],
  },
};

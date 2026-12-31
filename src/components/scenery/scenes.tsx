import React from 'react';

/**
 * Hand-built line and flat scenes of Ethiopian heritage, one for each heritage theme.
 * They are drawn in the theme's own colours through the classes in globals.css
 * (.sc-far, .sc-mid, .sc-near, .sc-accent, .sc-line, .sc-fine) and sit low on the page,
 * behind the content, so they never compete with the passage.
 *
 * Each scene takes the typing progress (0 to 1) and whether the test is done, and moves one
 * thing gently with it: a border being woven, the sun rising, boats crossing, a fire growing.
 */
export interface SceneProps {
  /** How far through the test the typist is, 0 to 1. */
  p: number;
  /** True once the test is finished, for the small closing reveal. */
  done: boolean;
}

export const VIEW_W = 1200;
export const VIEW_H = 300;

/** A small, repeatable random sequence, so a scene looks the same on every visit and every render. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/* ---------- Tilet and Netela: the woven border of a habesha shawl ---------- */

/** One repeat of a tilet motif, 48 wide: a lozenge with a cross inside, and steps between. */
function TiletMotif({ x, y, fine = false }: { x: number; y: number; fine?: boolean }) {
  const h = fine ? 14 : 20;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="sc-accent" d={`M24 ${-h}L${24 + h} 0L24 ${h}L${24 - h} 0Z`} />
      <path className="sc-bg" d={`M24 ${-h + 5}L${24 + h - 5} 0L24 ${h - 5}L${24 - h + 5} 0Z`} />
      <path className="sc-accent" d={`M22.5 ${-h + 9}h3v${h * 2 - 18}h-3z M${24 - h + 9} -1.5h${h * 2 - 18}v3h-${h * 2 - 18}z`} />
      {!fine && <path className="sc-mid" d="M0 -4h4v-4h4v4h-4v4h-4z M40 4h4v4h4v-4h-4v-4h-4z" />}
    </g>
  );
}

function WovenBand({ p, done, fine }: SceneProps & { fine: boolean }) {
  const y = fine ? 250 : 236;
  // The whole border is always there in a quiet tone; typing weaves the coloured thread across it.
  const reveal = done ? 1 : clamp01(p);
  const motifs = Array.from({ length: Math.ceil(VIEW_W / 48) + 1 }, (_, i) => i * 48);
  const id = fine ? 'netela-weave' : 'tilet-weave';
  const border = (
    <>
      <rect className="sc-mid" x="0" y={y - (fine ? 22 : 30)} width={VIEW_W} height="3" />
      <rect className="sc-mid" x="0" y={y + (fine ? 19 : 27)} width={VIEW_W} height="3" />
      {!fine && (
        <>
          <rect className="sc-accent" x="0" y={y - 38} width={VIEW_W} height="2" />
          <rect className="sc-accent" x="0" y={y + 36} width={VIEW_W} height="2" />
        </>
      )}
      {motifs.map((x) => (
        <TiletMotif key={x} x={x} y={y} fine={fine} />
      ))}
    </>
  );
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect className="sc-grow" x="0" y="0" height={VIEW_H} width={VIEW_W} style={{ transform: `scaleX(${reveal})` }} />
        </clipPath>
      </defs>
      {/* A few weft lines of plain cloth just above the border. */}
      <g className="sc-fine">
        {[0, 1, 2].map((i) => (
          <line key={i} x1="0" x2={VIEW_W} y1={y - 48 - i * 10} y2={y - 48 - i * 10} />
        ))}
      </g>
      <g className="sc-base">{border}</g>
      <g clipPath={`url(#${id})`}>{border}</g>
      {/* The shuttle, at the edge of what is woven. */}
      {!done && reveal > 0 && reveal < 1 && (
        <rect className="sc-accent sc-move" x={0} y={y - 26} width="2" height="52" style={{ transform: `translateX(${VIEW_W * reveal}px)` }} />
      )}
      {fine && (
        // Netela fringe: knotted tassels along the bottom edge.
        <g className="sc-line">
          {Array.from({ length: 100 }, (_, i) => (
            <path key={i} d={`M${6 + i * 12} 276v12 M${3 + i * 12} 288l3 8 M${9 + i * 12} 288l-3 8`} />
          ))}
        </g>
      )}
    </>
  );
}

export function TiletScene(props: SceneProps) {
  return <WovenBand {...props} fine={false} />;
}

export function NetelaScene(props: SceneProps) {
  return <WovenBand {...props} fine />;
}

/* ---------- Simien: the escarpment, layered ridges and a rising sun ---------- */

/**
 * A ridge line in the shape of the Simien escarpment: long tablelands that end in sheer
 * cliffs, with the odd sharp peak rising above them.
 */
function escarpment(seed: number, base: number, height: number): string {
  const r = seeded(seed);
  let d = `M0 ${VIEW_H}L0 ${base}`;
  let x = 0;
  let y = base - height * 0.4;
  while (x < VIEW_W) {
    const kind = r();
    if (kind < 0.5) {
      // Tableland: almost flat, gently rough.
      const w = 70 + r() * 110;
      for (let i = 1; i <= 4; i++) d += `L${(x + (w * i) / 4).toFixed(1)} ${(y + (r() - 0.5) * 5).toFixed(1)}`;
      x += w;
    } else if (kind < 0.85) {
      // Cliff: a near-vertical drop or rise to a new level.
      const ny = Math.min(base + 10, Math.max(base - height, y + (r() < 0.5 ? -1 : 1) * height * (0.35 + r() * 0.4)));
      d += `L${(x + 6 + r() * 6).toFixed(1)} ${ny.toFixed(1)}`;
      x += 12;
      y = ny;
    } else {
      // Peak.
      const top = Math.max(base - height * 1.35, y - height * (0.4 + r() * 0.4));
      d += `L${(x + 26).toFixed(1)} ${top.toFixed(1)}L${(x + 52).toFixed(1)} ${(y + 4).toFixed(1)}`;
      x += 52;
    }
  }
  return `${d}L${VIEW_W} ${y.toFixed(1)}L${VIEW_W} ${VIEW_H}Z`;
}

export function SimienScene({ p, done }: SceneProps) {
  const sun = done ? 1 : clamp01(p);
  return (
    <>
      <circle className="sc-accent-soft sc-move" cx="820" cy="0" r="26" style={{ transform: `translateY(${200 - 120 * sun}px)` }} />
      <path className="sc-far" d={escarpment(11, 175, 80)} />
      <g className="sc-fine sc-move" style={{ transform: `translateX(${-30 * p}px)` }}>
        <path d="M80 200h220M380 192h160M700 204h260M1010 196h150" />
      </g>
      <path className="sc-mid" d={escarpment(29, 222, 60)} />
      <path className="sc-near" d={escarpment(47, 268, 36)} />
    </>
  );
}

/* ---------- Danakil: salt flats, sulphur terraces and a salt caravan ---------- */

function Camel({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className="sc-near">
      <ellipse cx="0" cy="0" rx="18" ry="8" />
      <path d="M-8 -6q8 -14 16 0z" />
      <path d="M16 -2l10 -14l4 1l-1 6l-6 -1l-5 10z" />
      <path d="M-13 4h3v20h-3z M-5 5h3v19h-3z M6 5h3v19h-3z M12 4h3v20h-3z" />
      <rect className="sc-accent" x="-10" y="-14" width="10" height="5" rx="1" />
    </g>
  );
}

export function DanakilScene({ p, done }: SceneProps) {
  const r = seeded(7);
  const cells: string[] = [];
  for (let row = 0; row < 3; row++) {
    const y = 250 + row * 16;
    for (let x = -20; x < VIEW_W; x += 40 + row * 18) {
      const w = 34 + row * 16 + r() * 8;
      cells.push(`M${x} ${y}l${w / 4} -6h${w / 2}l${w / 4} 6l${-w / 4} 6h${-w / 2}z`);
    }
  }
  const walk = done ? 1 : clamp01(p);
  return (
    <>
      {/* Dallol terraces: rounded mounds with small acid pools. */}
      <path className="sc-far" d="M760 240q30 -60 80 -62q40 2 60 30q30 -40 70 -34q50 8 70 66z" />
      <path className="sc-mid" d="M800 240q20 -30 52 -32q26 0 40 18h-92z M930 240q16 -26 46 -26q30 2 44 26z" />
      <g className="sc-accent">
        <ellipse cx="850" cy="214" rx="10" ry="3" />
        <ellipse cx="972" cy="222" rx="12" ry="3" />
        <ellipse cx="902" cy="198" rx="7" ry="2" />
      </g>
      <rect className="sc-mid" x="0" y="240" width={VIEW_W} height="60" />
      <path className="sc-line" d={cells.join('')} />
      <g className="sc-move" style={{ transform: `translateX(${80 + 420 * walk}px)` }}>
        <Camel x={0} y={214} />
        <Camel x={-56} y={216} s={0.92} />
        <Camel x={-108} y={218} s={0.85} />
        <path className="sc-line" d="M26 206L -40 208M-30 208L-94 211" />
      </g>
    </>
  );
}

/* ---------- Lalibela: Bete Giyorgis, the cross church cut into the rock, from above ---------- */

/** The stepped cross of Bete Giyorgis as an outline, centred at 0,0, arm half-width a, reach r. */
function steppedCross(a: number, r: number, step: number): string {
  // One quarter of the outline, then rotated four times.
  const q = [
    [a, -r],
    [a, -r + step],
    [a + step, -r + step],
    [a + step, -a - step],
    [r - step, -a - step],
    [r - step, -a],
    [r, -a],
  ];
  const pts: number[][] = [];
  for (let k = 0; k < 4; k++) {
    const [c, s] = [Math.cos((k * Math.PI) / 2), Math.sin((k * Math.PI) / 2)];
    for (const [x, y] of q) pts.push([x * c - y * s, x * s + y * c]);
  }
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

export function LalibelaScene({ p, done }: SceneProps) {
  const drawn = done ? 1 : 0.15 + 0.85 * clamp01(p);
  const r = seeded(3);
  return (
    <>
      {/* Rock ground with tool marks. */}
      <rect className="sc-far" x="0" y="150" width={VIEW_W} height="150" />
      <g className="sc-fine">
        {Array.from({ length: 60 }, (_, i) => {
          const x = r() * VIEW_W;
          const y = 160 + r() * 130;
          return <path key={i} d={`M${x.toFixed(0)} ${y.toFixed(0)}l${(8 + r() * 14).toFixed(0)} ${(r() * 4 - 2).toFixed(1)}`} />;
        })}
      </g>
      {/* The trench around the church, and the passage leading in. */}
      <path className="sc-mid" d="M490 140h220v170h-220z M300 222h190v14h-190z" />
      <g transform="translate(600 240)">
        {[86, 70, 54].map((reach, i) => (
          <path
            key={reach}
            className={i === 0 ? 'sc-near' : 'sc-line sc-draw'}
            d={steppedCross(reach * 0.32, reach, reach * 0.12)}
            pathLength={1}
            style={i === 0 ? undefined : { strokeDasharray: 1, strokeDashoffset: 1 - drawn }}
          />
        ))}
        <path className="sc-accent" d="M-4 -16h8v32h-8z M-16 -4h32v8h-32z" style={{ opacity: drawn }} />
      </g>
    </>
  );
}

/* ---------- Lake Tana: papyrus tankwa boats, reeds and an island church ---------- */

function Tankwa({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path className="sc-near" d="M-56 -8q56 22 112 0l-4 9q-52 18 -104 0z" />
      <path className="sc-line" d="M-40 -2v8M-24 1v9M-8 2v10M8 2v10M24 1v9M40 -2v8" />
      <circle className="sc-near" cx="6" cy="-38" r="5" />
      <path className="sc-near" d="M3 -32h6l3 26h-12z" />
      <path className="sc-line" d="M14 -30l26 34" />
    </g>
  );
}

function Papyrus({ x, h }: { x: number; h: number }) {
  return (
    <g className="sc-line">
      <path d={`M${x} 300V${300 - h}`} />
      <path d={`M${x} ${300 - h}l-12 -10M${x} ${300 - h}l-6 -14M${x} ${300 - h}v-15M${x} ${300 - h}l6 -14M${x} ${300 - h}l12 -10`} />
    </g>
  );
}

export function TanaScene({ p, done }: SceneProps) {
  const drift = done ? 1 : clamp01(p);
  return (
    <>
      {/* An island monastery on the far shore: a round church with a conical roof. */}
      <path className="sc-far" d="M880 214q60 -26 140 0z" />
      <path className="sc-far" d="M928 208v-18h44v18z M920 190l30 -28l30 28z" />
      <path className="sc-accent" d="M949 162v-14M944 153h10" strokeWidth={2} style={{ stroke: 'var(--main-color)' }} />
      <rect className="sc-mid" x="0" y="214" width={VIEW_W} height="86" />
      <g className="sc-fine">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${(i * 97) % VIEW_W} ${226 + (i % 5) * 14}h${40 + (i % 3) * 24}`} />
        ))}
      </g>
      <g className="sc-move" style={{ transform: `translateX(${-60 + 220 * drift}px)` }}>
        <Tankwa x={330} y={250} />
      </g>
      <g className="sc-move" style={{ transform: `translateX(${40 - 120 * drift}px)` }}>
        <Tankwa x={700} y={272} flip />
      </g>
      {[30, 52, 70, 1110, 1134, 1160, 1180].map((x, i) => (
        <Papyrus key={x} x={x} h={70 + (i % 3) * 18} />
      ))}
    </>
  );
}

/* ---------- Meskel: the Demera bonfire with its cross, among adey abeba daisies ---------- */

function Daisy({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} className="sc-mid" cx="0" cy="-6" rx="2.4" ry="5" transform={`rotate(${i * 45})`} />
      ))}
      <circle className="sc-accent" r="3" />
    </g>
  );
}

export function MeskelScene({ p, done }: SceneProps) {
  const fire = done ? 1 : 0.25 + 0.75 * clamp01(p);
  const r = seeded(5);
  const daisies = Array.from({ length: 34 }, () => ({ x: r() * VIEW_W, y: 250 + r() * 44, s: 0.7 + r() * 0.7 }));
  return (
    <>
      <rect className="sc-far" x="0" y="248" width={VIEW_W} height="52" />
      <g transform="translate(600 250)">
        {/* Flames rising from the base of the Demera. */}
        <g className="sc-move" style={{ transform: `scaleY(${fire})`, transformOrigin: '0 0' }}>
          <path className="sc-accent-soft" d="M-64 0q4 -46 22 -70q0 30 12 42q-2 -52 22 -92q18 44 12 80q14 -16 20 -44q26 40 30 84z" />
          <path className="sc-accent" d="M-40 0q4 -30 16 -46q2 22 10 28q0 -36 16 -60q12 30 8 54q10 -10 14 -28q16 26 18 52z" />
        </g>
        {/* The poles of the Demera, tied into a cone, with the Meskel cross on top. */}
        <path className="sc-line" d="M-58 0L0 -170L58 0M-34 0L0 -170L34 0M-12 0L0 -170L12 0" />
        <path className="sc-near" d="M-2 -170v-34h4v34z M-12 -192h24v4h-24z" />
        <g className="sc-near">
          <circle cx="0" cy="-206" r="3.5" />
          <circle cx="-14" cy="-190" r="3" />
          <circle cx="14" cy="-190" r="3" />
        </g>
      </g>
      {daisies.map((d, i) => (
        <Daisy key={i} {...d} />
      ))}
    </>
  );
}

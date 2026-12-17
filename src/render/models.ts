import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  OctahedronGeometry,
  PlaneGeometry,
  RingGeometry,
  SphereGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from './palette';

/** Bakes vertex colours: faces pointing up get `top`, the rest get `side`. */
function paint(g: BufferGeometry, top: Color | string, side: Color | string = top): BufferGeometry {
  const geo = g.index ? g.toNonIndexed() : g;
  const normal = geo.getAttribute('normal');
  const colors = new Float32Array(normal.count * 3);
  const up = new Color(top);
  const other = new Color(side);
  for (let i = 0; i < normal.count; i++) (normal.getY(i) > 0.7 ? up : other).toArray(colors, i * 3);
  geo.setAttribute('color', new BufferAttribute(colors, 3));
  return geo;
}

function merge(...parts: BufferGeometry[]): BufferGeometry {
  const geo = mergeGeometries(parts);
  if (!geo) throw new Error('Could not merge model parts');
  return geo;
}

/**
 * The top of a tile, a flat white square at y = 0 coloured per instance. Tiles have no hidden
 * sides: those leak through as dotted seams at tile edges.
 */
export function top(): BufferGeometry {
  return paint(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), '#ffffff');
}

/** One vertical band on the +z side of a tile, from `upper` down to `lower`. */
function band(upper: number, lower: number, color: string): BufferGeometry {
  return paint(new PlaneGeometry(1, upper - lower).translate(0, (upper + lower) / 2, 0.5), color);
}

/** The lip on the +z side of a tile: white, coloured per instance. */
export function lip(): BufferGeometry {
  return band(0, -0.12, '#ffffff');
}

/** The slab side below the lip on the +z side of a tile: two soil bands and a stone band. */
export function cliff(): BufferGeometry {
  return merge(
    band(-0.12, -0.4, P.soil[0]),
    band(-0.4, -0.64, P.soil[1]),
    band(-0.64, -0.98, P.stone[0]),
  );
}

/**
 * Water spilling over the slab edge on the +z side of a tile: stripes of water and highlight
 * that thin into foam at the bottom (SPEC section 18).
 */
export function waterfall(): BufferGeometry {
  const rows = 8;
  const geo = new PlaneGeometry(0.84, 1.05, 1, rows).translate(0, -0.525, 0.512).toNonIndexed();
  const pos = geo.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  const water = new Color(P.water);
  const light = new Color(P.waterHighlight);
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    const t = -pos.getY(i) / 1.05;
    const stripe = Math.floor(t * rows + pos.getX(i) * 3) % 2 ? 0.35 : 0;
    c.copy(water)
      .lerp(light, Math.min(1, stripe + t * t * 0.8))
      .toArray(colors, i * 3);
  }
  geo.setAttribute('color', new BufferAttribute(colors, 3));
  return geo;
}

/** A tapering stone root that hangs below the slab, one unit tall, top at y = 0. */
export function underside(): BufferGeometry {
  return paint(
    new CylinderGeometry(Math.SQRT1_2, 0.18, 1, 4, 1).rotateY(Math.PI / 4).translate(0, -0.5, 0),
    P.stone[0],
  );
}

/** A tree trunk, shared by round trees and pines. */
export function trunk(): BufferGeometry {
  return paint(new CylinderGeometry(0.045, 0.06, 0.24, 6).translate(0, 0.12, 0), P.trunk);
}

/** A round tree's crown: white on top, shaded below, coloured per instance by the season. */
export function crown(): BufferGeometry {
  return paint(new SphereGeometry(0.21, 10, 7).translate(0, 0.42, 0), '#ffffff', '#B4B4B4');
}

/** A pine's two cones, white, coloured per instance by the season. */
export function pineCrown(): BufferGeometry {
  return merge(
    paint(new ConeGeometry(0.22, 0.38, 8).translate(0, 0.32, 0), '#ffffff'),
    paint(new ConeGeometry(0.16, 0.32, 8).translate(0, 0.55, 0), '#ffffff'),
  );
}

/** Two rock peaks, the tall one with a snow cap. */
export function peak(): BufferGeometry {
  const h = 0.85;
  const r = 0.4;
  const capH = h * 0.36;
  return merge(
    paint(new ConeGeometry(r, h, 6).translate(0, h / 2, 0), P.rock),
    paint(new ConeGeometry(r * 0.39, capH, 6).translate(0, h - capH / 2 + 0.01, 0), P.snow),
    paint(new ConeGeometry(0.24, 0.48, 6).translate(0.24, 0.24, 0.22), P.rockShade),
  );
}

export function rocks(): BufferGeometry {
  const rock = (r: number, x: number, z: number, color: string) =>
    paint(new DodecahedronGeometry(r).scale(1, 0.75, 1).translate(x, r * 0.5, z), color);
  return merge(
    rock(0.2, -0.12, 0.04, P.rock),
    rock(0.14, 0.18, -0.12, P.rockShade),
    rock(0.1, 0.13, 0.22, P.rock),
  );
}

/** A flat glint lying on the water. */
export function glint(): BufferGeometry {
  return paint(
    new CircleGeometry(0.06, 12).rotateX(-Math.PI / 2).scale(2.6, 1, 1),
    P.waterHighlight,
  );
}

/** A square frame lying on a tile, `width` thick, inset a little from the tile's edge. */
export function frame(width: number, inset = 0.04): BufferGeometry {
  const outer = (0.5 - inset) * Math.SQRT2;
  const ring = new RingGeometry(outer - width * Math.SQRT2, outer, 4, 1, Math.PI / 4);
  return paint(ring.rotateX(-Math.PI / 2), '#ffffff');
}

// Buildings (SPEC section 18). Each is built facing +z, the side the camera sees, on a tile
// centred at the origin with its ground at y = 0.

/** A box resting on y = `y`, its top face painted `top`. */
function box(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: string,
  top = color,
) {
  return paint(new BoxGeometry(w, h, d).translate(x, y + h / 2, z), top, color);
}

/** A square pyramid roof over a `w` wide box whose walls end at `y`. */
function pyramid(w: number, h: number, x: number, y: number, z: number, color: string) {
  const r = (w / 2) * Math.SQRT2 * 1.18;
  return paint(new ConeGeometry(r, h, 4).rotateY(Math.PI / 4).translate(x, y + h / 2, z), color);
}

/** A triangular prism lying along x, apex up, its base `width` wide resting on y = `y`. */
function prism(width: number, length: number, x: number, y: number, z: number, color: string) {
  const r = width / Math.sqrt(3);
  return paint(
    new CylinderGeometry(r, r, length, 3, 1, false, Math.PI / 2)
      .rotateZ(Math.PI / 2)
      .translate(x, y + r / 2, z),
    color,
  );
}

function house(w: number, h: number, x: number, z: number, roof: string) {
  return [
    box(w, h, w, x, 0, z, P.walls, P.wallShade),
    box(w * 0.28, h * 0.62, 0.02, x, 0, z + w / 2, P.trunk),
    box(0.02, h * 0.3, w * 0.26, x + w / 2, h * 0.42, z, P.wallShade),
    pyramid(w, h * 0.95, x, h, z, roof),
  ];
}

const log = (x: number, y: number, z: number) =>
  paint(
    new CylinderGeometry(0.05, 0.05, 0.34, 8).rotateZ(Math.PI / 2).translate(x, y + 0.05, z),
    P.trunk,
    P.plank,
  );

export const buildingModels = {
  hut: () => merge(...house(0.42, 0.3, 0, 0, P.roofs[0])),
  woodcutter: () =>
    merge(
      ...house(0.34, 0.26, -0.12, -0.1, P.roofs[1]),
      log(0.12, 0, 0.22),
      log(0.12, 0, 0.32),
      log(0.12, 0.09, 0.27),
    ),
  quarry: () =>
    merge(
      box(0.2, 0.16, 0.2, -0.16, 0, -0.1, P.rockShade, P.rock),
      box(0.2, 0.16, 0.2, 0.08, 0, -0.14, P.rockShade, P.rock),
      box(0.2, 0.16, 0.2, -0.04, 0.16, -0.12, P.rockShade, P.rock),
      box(0.16, 0.12, 0.16, 0.2, 0, 0.18, P.rockShade, P.rock),
      box(0.16, 0.12, 0.16, -0.14, 0, 0.2, P.rockShade, P.rock),
    ),
  dock: () =>
    merge(
      box(0.3, 0.04, 0.9, 0, 0.0, 0.3, P.plank),
      box(0.05, 0.12, 0.05, -0.13, -0.1, 0.7, P.trunk),
      box(0.05, 0.12, 0.05, 0.13, -0.1, 0.7, P.trunk),
      box(0.16, 0.06, 0.34, 0.3, -0.06, 0.62, P.trunk, P.plank),
      box(0.12, 0.02, 0.06, 0.3, 0.0, 0.62, P.plank),
    ),
  farm: () =>
    merge(
      box(0.86, 0.03, 0.86, 0, 0, 0, P.soil[0]),
      ...[-0.3, -0.1, 0.1, 0.3].map((z) =>
        box(0.8, 0.07, 0.1, 0, 0.03, z, P.tree, P.treeHighlight),
      ),
    ),
  camp: () =>
    merge(
      prism(0.4, 0.42, -0.05, 0, 0, P.walls),
      box(0.025, 0.5, 0.025, 0.24, 0, 0.18, P.trunk),
      box(0.012, 0.1, 0.16, 0.24, 0.38, 0.26, P.roofs[0]),
      box(0.1, 0.06, 0.1, 0.18, 0, -0.22, P.trunk, P.plank),
    ),
  storehouse: () =>
    merge(
      box(0.74, 0.32, 0.5, 0, 0, 0, P.walls, P.wallShade),
      box(0.22, 0.24, 0.02, 0, 0, 0.25, P.trunk),
      prism(0.58, 0.82, 0, 0.32, 0, P.roofs[2]),
    ),
  'stilt-house': () =>
    merge(
      ...[
        [-0.15, -0.15],
        [0.15, -0.15],
        [-0.15, 0.15],
        [0.15, 0.15],
      ].map(([x, z]) => box(0.05, 0.3, 0.05, x!, -0.12, z!, P.trunk)),
      box(0.5, 0.04, 0.5, 0, 0.14, 0, P.trunk, P.plank),
      ...house(0.36, 0.24, 0, 0, P.roofs[2]).map((g) => g.translate(0, 0.18, 0)),
    ),
  sawmill: () =>
    merge(
      box(0.5, 0.26, 0.38, -0.06, 0, -0.06, P.walls, P.wallShade),
      prism(0.48, 0.56, -0.06, 0.26, -0.06, P.roofs[1]),
      paint(
        new CylinderGeometry(0.17, 0.17, 0.06, 12).rotateZ(Math.PI / 2).translate(0.24, 0.17, 0.08),
        P.plank,
        P.trunk,
      ),
      log(-0.1, 0, 0.27),
      log(-0.1, 0.09, 0.27),
    ),
  // Cut blocks stacked square beside a small shed: worked stone, not the rough quarry pile.
  mason: () =>
    merge(
      ...house(0.3, 0.24, -0.18, -0.16, P.roofs[2]),
      box(0.16, 0.1, 0.16, 0.16, 0, -0.08, P.rockShade, P.rock),
      box(0.16, 0.1, 0.16, 0.16, 0.1, -0.08, P.rockShade, P.rock),
      box(0.16, 0.1, 0.16, 0.16, 0, 0.12, P.rockShade, P.rock),
      box(0.16, 0.1, 0.16, -0.06, 0, 0.2, P.rockShade, P.rock),
      box(0.3, 0.02, 0.04, -0.1, 0, 0.36, P.plank),
    ),
  // Four small fruit trees in a square, with fruit.
  orchard: () =>
    merge(
      ...[
        [-0.2, -0.2],
        [0.2, -0.2],
        [-0.2, 0.2],
        [0.2, 0.2],
      ].flatMap(([x, z]) => [
        box(0.04, 0.12, 0.04, x!, 0, z!, P.trunk),
        paint(new SphereGeometry(0.12, 8, 6).translate(x!, 0.2, z!), P.treeHighlight, P.tree),
        paint(new SphereGeometry(0.025, 6, 4).translate(x! + 0.08, 0.22, z! + 0.07), '#E8A23A'),
        paint(new SphereGeometry(0.025, 6, 4).translate(x! - 0.06, 0.16, z! + 0.09), '#D8394B'),
      ]),
    ),
  'stone-house': () =>
    merge(
      box(0.46, 0.34, 0.46, 0, 0, 0, P.stone[0], P.stone[1]),
      box(0.13, 0.22, 0.02, 0, 0, 0.23, P.trunk),
      box(0.02, 0.1, 0.12, 0.23, 0.17, 0, P.wallShade),
      pyramid(0.46, 0.3, 0, 0.34, 0, P.roofs[0]),
    ),
  lantern: () =>
    merge(
      box(0.04, 0.42, 0.04, 0, 0, 0, P.trunk),
      box(0.12, 0.02, 0.04, 0.05, 0.4, 0, P.trunk),
      box(0.08, 0.1, 0.08, 0.1, 0.3, 0, P.light),
    ),
  smokehouse: () =>
    merge(
      box(0.4, 0.26, 0.34, -0.04, 0, -0.04, P.plank, P.trunk),
      prism(0.38, 0.5, -0.04, 0.26, -0.04, P.trunk),
      box(0.08, 0.2, 0.08, 0.1, 0.36, -0.1, P.stone[1], P.stone[0]),
      // Fish drying on a rack in front.
      box(0.34, 0.02, 0.02, 0.02, 0.2, 0.26, P.trunk),
      box(0.02, 0.2, 0.02, -0.15, 0, 0.26, P.trunk),
      box(0.02, 0.2, 0.02, 0.19, 0, 0.26, P.trunk),
      ...[-0.07, 0.03, 0.12].map((x) => box(0.04, 0.09, 0.015, x, 0.1, 0.26, '#C8D4DC')),
    ),
  granary: () =>
    merge(
      paint(
        new CylinderGeometry(0.22, 0.24, 0.34, 10).translate(-0.06, 0.17, -0.04),
        P.walls,
        P.wallShade,
      ),
      paint(new ConeGeometry(0.29, 0.26, 10).translate(-0.06, 0.47, -0.04), P.roofs[1]),
      box(0.12, 0.2, 0.02, -0.06, 0, 0.2, P.trunk),
      box(0.14, 0.12, 0.14, 0.24, 0, 0.18, P.plank, P.trunk),
    ),
  harbour: () =>
    merge(
      box(0.9, 0.05, 0.42, 0, 0, -0.08, P.plank),
      ...[-0.38, 0, 0.38].map((x) => box(0.06, 0.16, 0.06, x, -0.14, 0.1, P.trunk)),
      // A small boat with a mast, moored alongside.
      box(0.5, 0.08, 0.18, 0.02, -0.06, 0.28, P.trunk, P.plank),
      box(0.025, 0.42, 0.025, 0.02, 0.02, 0.28, P.trunk),
      prism(0.22, 0.02, 0.1, 0.1, 0.28, P.walls),
      box(0.16, 0.14, 0.16, -0.3, 0.05, -0.14, P.plank, P.trunk),
    ),
  // Landmarks: one of each per world, and taller than anything else.
  lighthouse: () =>
    merge(
      box(0.62, 0.06, 0.62, 0, 0, 0, P.stone[0], P.stone[1]),
      ...[0, 1, 2, 3].map((i) =>
        paint(
          new CylinderGeometry(0.19 - i * 0.015, 0.2 - i * 0.015, 0.28, 12).translate(
            0,
            0.2 + i * 0.28,
            0,
          ),
          i % 2 ? P.roofs[0] : P.walls,
          i % 2 ? P.roofs[0] : P.wallShade,
        ),
      ),
      box(0.34, 0.03, 0.34, 0, 1.18, 0, P.trunk),
      paint(new CylinderGeometry(0.11, 0.11, 0.15, 8).translate(0, 1.285, 0), P.light),
      paint(new ConeGeometry(0.16, 0.18, 8).translate(0, 1.45, 0), P.roofs[0]),
    ),
  // A timber hall on a stone base, with a tall roof, horns at both ends and a banner.
  'long-hall': () =>
    merge(
      box(0.94, 0.06, 0.52, 0, 0, 0, P.stone[1], P.stone[0]),
      box(0.86, 0.3, 0.44, 0, 0.06, 0, P.plank, P.trunk),
      ...[-0.43, -0.15, 0.15, 0.43].map((x) => box(0.05, 0.3, 0.05, x, 0.06, 0.22, P.trunk)),
      box(0.16, 0.24, 0.02, 0, 0.06, 0.225, P.trunk),
      ...[-0.28, 0.28].map((x) => box(0.1, 0.08, 0.02, x, 0.16, 0.225, P.wallShade)),
      prism(0.6, 1.0, 0, 0.36, 0, P.hallRoof),
      ...[-0.5, 0.5].map((x) => box(0.04, 0.18, 0.04, x, 0.76, 0, P.trunk)),
      box(0.02, 0.62, 0.02, 0.44, 0, 0.36, P.trunk),
      box(0.12, 0.16, 0.01, 0.38, 0.42, 0.36, P.roofs[0]),
    ),
  tower: () =>
    merge(
      box(0.4, 0.9, 0.4, 0, 0, 0, P.stone[0], P.stone[1]),
      ...[
        [-0.15, -0.15],
        [0.15, -0.15],
        [-0.15, 0.15],
        [0.15, 0.15],
      ].map(([x, z]) => box(0.1, 0.1, 0.1, x!, 0.9, z!, P.stone[0], P.stone[1])),
      box(0.12, 0.2, 0.02, 0, 0, 0.2, P.trunk),
      box(0.06, 0.1, 0.02, 0.08, 0.55, 0.2, P.trunk),
      box(0.02, 0.24, 0.02, 0, 1.0, 0, P.trunk),
      box(0.14, 0.08, 0.01, 0.07, 1.14, 0, P.roofs[2]),
    ),
} satisfies Record<string, () => BufferGeometry>;

/** A helper at work: a tiny figure, 0.14 tall. */
export const helper = () =>
  merge(
    paint(new CylinderGeometry(0.03, 0.04, 0.09, 8).translate(0, 0.045, 0), P.shirt),
    paint(new SphereGeometry(0.03, 8, 6).translate(0, 0.12, 0), P.skin),
  );

// Finds (SPEC section 14a): small props on a tile, each with a gold marker floating above.

/** The gold marker over a find; drawn on its own so it can glow at night. */
export const findMarker = () =>
  paint(new OctahedronGeometry(0.13).rotateY(Math.PI / 4).translate(0, 0.86, 0), P.light);

const pebble = (r: number, x: number, y: number, z: number, color: string) =>
  paint(new DodecahedronGeometry(r).translate(x, y + r * 0.8, z), color);

export const findModels = {
  ruins: () =>
    merge(
      box(0.09, 0.34, 0.09, -0.13, 0, -0.06, P.stone[0], P.rock),
      box(0.09, 0.2, 0.09, 0.11, 0, -0.12, P.stone[0], P.rock),
      box(0.3, 0.07, 0.09, 0.02, 0, 0.14, P.stone[1], P.rock),
    ),
  berries: () =>
    merge(
      paint(new SphereGeometry(0.14, 8, 6).translate(0, 0.12, 0), P.treeHighlight, P.pine),
      ...[
        [0.09, 0.2, 0.07],
        [-0.07, 0.17, 0.1],
        [0.02, 0.24, -0.08],
        [0.12, 0.1, -0.04],
        [-0.11, 0.09, -0.06],
      ].map(([x, y, z]) => paint(new SphereGeometry(0.03, 6, 4).translate(x!, y!, z!), '#D8394B')),
    ),
  driftwood: () =>
    merge(
      paint(
        new CylinderGeometry(0.035, 0.045, 0.46, 6).rotateZ(Math.PI / 2).translate(0, 0.04, 0.02),
        '#C9B89C',
        '#A8957A',
      ),
      paint(
        new CylinderGeometry(0.03, 0.035, 0.3, 6)
          .rotateZ(Math.PI / 2)
          .rotateY(0.9)
          .translate(0.02, 0.1, -0.06),
        '#C9B89C',
        '#A8957A',
      ),
    ),
  cairn: () =>
    merge(
      pebble(0.1, 0, 0, 0, P.stone[0]),
      pebble(0.075, 0.01, 0.15, 0, P.rock),
      pebble(0.05, 0, 0.27, 0.01, P.stone[0]),
    ),
  // Five tall grey stones in a ring around a flat, mossy one.
  stones: () =>
    merge(
      ...[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return box(
          0.1,
          0.32 + (i % 2) * 0.1,
          0.07,
          Math.cos(a) * 0.28,
          0,
          Math.sin(a) * 0.28,
          P.rock,
          P.stone[0],
        );
      }),
      box(0.2, 0.04, 0.14, 0, 0, 0, P.stone[1], P.tree),
    ),
  // A small round pool, bright, with a few stones at its rim: it stays once searched.
  spring: () =>
    merge(
      paint(
        new CylinderGeometry(0.2, 0.22, 0.03, 12).translate(0.05, 0.015, 0.05),
        P.water,
        P.stone[1],
      ),
      paint(
        new CylinderGeometry(0.08, 0.08, 0.032, 10).translate(0.0, 0.017, 0.0),
        P.waterHighlight,
      ),
      pebble(0.06, -0.16, 0, -0.1, P.stone[0]),
      pebble(0.05, 0.22, 0, -0.08, P.rock),
      pebble(0.045, -0.12, 0, 0.2, P.stone[0]),
    ),
  // Squared grey stones with a pale streak: stone worth cutting.
  seam: () =>
    merge(
      box(0.16, 0.12, 0.14, -0.08, 0, -0.04, P.rockShade, P.rock),
      box(0.12, 0.18, 0.12, 0.1, 0, -0.1, P.rockShade, P.rock),
      box(0.13, 0.03, 0.15, -0.08, 0.12, -0.04, '#E6EBF0'),
      box(0.13, 0.03, 0.13, 0.1, 0.18, -0.1, '#E6EBF0'),
      box(0.1, 0.07, 0.1, 0.04, 0, 0.16, P.rockShade, P.rock),
    ),
  // A small rowing boat pulled up on the sand.
  cove: () =>
    merge(
      box(0.36, 0.08, 0.16, 0, 0, 0, P.trunk, P.plank),
      box(0.06, 0.06, 0.12, -0.2, 0.02, 0, P.trunk, P.plank),
      box(0.3, 0.02, 0.02, 0.02, 0.1, 0.1, P.plank),
    ),
} as const;

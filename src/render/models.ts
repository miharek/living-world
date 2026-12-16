import {
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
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

/** A tapering stone root that hangs below the slab, one unit tall, top at y = 0. */
export function underside(): BufferGeometry {
  return paint(
    new CylinderGeometry(Math.SQRT1_2, 0.18, 1, 4, 1).rotateY(Math.PI / 4).translate(0, -0.5, 0),
    P.stone[0],
  );
}

export function roundTree(): BufferGeometry {
  return merge(
    paint(new CylinderGeometry(0.045, 0.06, 0.24, 6).translate(0, 0.12, 0), P.trunk),
    paint(new SphereGeometry(0.21, 14, 10).translate(0, 0.42, 0), P.treeHighlight, P.tree),
  );
}

export function pine(): BufferGeometry {
  return merge(
    paint(new CylinderGeometry(0.04, 0.05, 0.16, 6).translate(0, 0.08, 0), P.trunk),
    paint(new ConeGeometry(0.22, 0.38, 8).translate(0, 0.32, 0), P.pine),
    paint(new ConeGeometry(0.16, 0.32, 8).translate(0, 0.55, 0), P.pine),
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

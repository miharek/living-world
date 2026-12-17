import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NotEqualStencilFunc,
  Object3D,
  OctahedronGeometry,
  PCFSoftShadowMap,
  PlaneGeometry,
  ReplaceStencilOp,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SCOUT, SIGHTS } from '../balance';
import { BUILDINGS } from '../sim/buildings';
import { hash2 } from '../sim/hash';
import { RESOURCES, type Placed, type Resource } from '../sim/state';
import type { Season } from '../sim/time';
import { key, type Terrain, type Tile } from '../sim/world';
import { createCamera, START_YAW } from './camera';
import { attachInput } from './input';
import { createLand, WATER_LEVEL, type Land } from './land';
import { glowAt, lightDirection, lightingAt } from './lighting';
import * as models from './models';
import { PALETTE as P, SEASON_COLORS } from './palette';
import { pick } from './pick';
import { buildTerrain, type TerrainCache } from './terrain';

/** A raised landmark stands this much taller per level, up to five levels' worth. */
const tall = (b: Placed) => 1 + 0.12 * Math.min((b.level ?? 1) - 1, 5);

/** Where a building's light sits at night, from its centre: x, height, z. */
const LIGHTS: Partial<Record<Placed['type'], [number, number, number]>> = {
  hut: [0.12, 0.13, 0.22],
  'stilt-house': [0.1, 0.32, 0.2],
  'stone-house': [0.13, 0.13, 0.24],
  camp: [0.18, 0.05, -0.22],
  lantern: [0.1, 0.35, 0],
  lighthouse: [0, 1.285, 0],
  'long-hall': [0.28, 0.19, 0.24],
  tower: [0.08, 0.6, 0.22],
};

/** Where each worker stands, from the building's centre; anything else uses WORK_SPOT. */
const WORK_SPOTS: Partial<Record<Placed['type'], [number, number, number][]>> = {
  farm: [[0.12, 0.1, 0.16]],
  dock: [[0, 0.04, 0.12]],
  harbour: [
    [-0.12, 0.05, -0.12],
    [0.24, 0.05, -0.2],
  ],
};
const WORK_SPOT: [number, number, number] = [0.34, 0, 0.32];
/** Buildings turn by a seeded quarter turn and up to this much more either way, in radians. */
const TURN_WOBBLE = 0.08;
/** The view turns in eighths, gliding over this many frames. */
const EIGHTH = Math.PI / 4;
const TURN_FRAMES = 12;
/** Moving water draws at most this many frames a second. */
const FPS = 30;
/** The selection ring: where it fades in, is brightest and fades out, from a cell's centre. */
const RING_RADII = [0.31, 0.4, 0.47] as const;
const RING_SEGMENTS = 32;
/** Mist this far from a frontier cell's centre still selects it. */
const MIST_REACH = 1;

export type Find = {
  x: number;
  y: number;
  kind: keyof typeof models.findModels;
  /** No marker: searched, or a sight, which has nothing to search. */
  searched?: boolean;
  /** A sight glimpsed through the mist, drawn faint. */
  faint?: boolean;
};

/** A scout under way: the cells of the way there, and when they set out, in game seconds. */
export type Walker = { path: [number, number][]; left: number };

/** A white disc fading out to its edge, for glows and mist. */
let radial: CanvasTexture | null = null;
function radialTexture(): CanvasTexture {
  if (radial) return radial;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return (radial = new CanvasTexture(c));
}

/** Marks the pixels a material draws as land, for the mist to leave alone. */
function solid<M extends Material>(material: M): M {
  material.stencilWrite = true;
  material.stencilRef = 1;
  material.stencilZPass = ReplaceStencilOp;
  return material;
}

/**
 * Water that moves: ripples drift over the surface and stripes run down the falls. `time` is
 * the shader's clock, in seconds.
 */
function waterMaterial(time: { value: number }): MeshLambertMaterial {
  const m = solid(new MeshLambertMaterial({ vertexColors: true }));
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSpot;\nvarying float vUp;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvSpot = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvUp = normal.y;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uTime;\nvarying vec3 vSpot;\nvarying float vUp;',
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float ripple = sin(vSpot.x * 2.1 + uTime * 0.8) * sin(vSpot.z * 2.7 - uTime * 0.6);
        float band = fract(vSpot.y * 3.0 + uTime * 0.9);
        float fall = smoothstep(0.3, 0.5, band) * (1.0 - smoothstep(0.5, 0.7, band));
        diffuseColor.rgb += mix(0.12 * fall, 0.035 * ripple, step(0.5, vUp));`,
      );
  };
  return m;
}

/** A soft ring lying on the ground: white, fading out to both sides. */
function ringGeometry(): BufferGeometry {
  const n = RING_SEGMENTS * RING_RADII.length;
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3));
  const colors = new Float32Array(n * 4).fill(1);
  for (let i = 0; i < RING_SEGMENTS; i++) {
    colors[i * 3 * 4 + 3] = 0;
    colors[(i * 3 + 2) * 4 + 3] = 0;
  }
  geo.setAttribute('color', new BufferAttribute(colors, 4));
  const index: number[] = [];
  for (let i = 0; i < RING_SEGMENTS; i++) {
    const j = (i + 1) % RING_SEGMENTS;
    for (let k = 0; k < RING_RADII.length - 1; k++) {
      const [a, b] = [i * 3 + k, j * 3 + k];
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  geo.setIndex(index);
  return geo;
}

interface Batch {
  geometry: BufferGeometry;
  material: Material;
  matrices: Matrix4[];
  colors: Color[];
  castShadow: boolean;
}

/** A plan drawn in the world: its building, rising as `progress` goes from 0 to 1. */
export type PlanView = Placed & { progress: number };

/** Where a building keeps its pile of each resource, from its centre (REWORK R2). */
const PILE_SPOT: [number, number, number] = [-0.34, 0, 0.3];
const STORE_SPOTS: [Resource, [number, number, number]][] = [
  ['wood', [-0.34, 0, 0.3]],
  ['stone', [0.34, 0, 0.3]],
  ['supplies', [-0.34, 0, -0.3]],
];
/** The pieces in a pile of each size, from empty to full. */
const PILE_PIECES = [0, 1, 3, 5, 6];

/** The piles a building keeps: what it stores, or else the first thing it makes. */
function pilesOf(type: Placed['type']): [Resource, [number, number, number]][] {
  const def = BUILDINGS[type];
  const stores = Object.keys(def.storage) as Resource[];
  if (stores.length > 1) return STORE_SPOTS.filter(([res]) => stores.includes(res));
  const res = stores[0] ?? (Object.keys(def.produces)[0] as Resource | undefined);
  return res ? [[res, PILE_SPOT]] : [];
}

export interface WorldView {
  /** Redraws the land. Call when revealed land changes. */
  setLand(tiles: Tile[], frontier: [number, number][], season: Season): void;
  setHour(hour: number): void;
  /**
   * Redraws the buildings, with a grey marker over each idle one, and the plans in their
   * scaffolds. Call when any of them changes.
   */
  setBuildings(buildings: Placed[], idle: boolean[], plans: PlanView[]): void;
  /** Draws each resource's piles at the size given, 0 for empty to 4 for full. */
  setStock(sizes: Record<Resource, number>): void;
  setShadows(on: boolean): void;
  /** Draws the finds not yet searched on explored land, and the sights. */
  setFinds(finds: Find[]): void;
  /** Draws the scouts walking, as of game time `time`; they walk on between calls. */
  setWalkers(walkers: Walker[], time: number): void;
  /** Highlights a tile, or nothing. */
  select(tile: { x: number; y: number } | null): void;
  /** Where the ground at a tile's centre shows on the canvas, in CSS pixels. */
  screenOf(x: number, y: number): { x: number; y: number };
  /** Pans, gently and only as far as needed, so a tile shows inside a box of the screen. */
  keepInView(
    tile: { x: number; y: number },
    box: { top: number; bottom: number; left: number; right: number },
  ): void;
  /** Glides the view to put `tile` in the middle, or jumps there when `instant`. */
  centerOn(tile: { x: number; y: number }, instant?: boolean): void;
}

/**
 * Draws the world into `container`. It redraws when something changes and, while `moving` and
 * motion is not reduced, up to FPS times a second for the water. `onTap` gets the revealed or
 * frontier tile that was tapped, or null for empty sky.
 */
export function createScene(
  container: HTMLElement,
  seed: number,
  origin: { x: number; y: number },
  onTap: (tile: { x: number; y: number } | null) => void,
  moving = true,
): WorldView {
  // The stencil lets the mist draw only where no land was drawn.
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, stencil: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  // Shadows are redrawn when something changes, not for each frame of moving water.
  renderer.shadowMap.autoUpdate = false;
  container.append(renderer.domElement);
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute(
    'aria-label',
    'Your island. Tap a tile to select it, or use the arrow keys and Enter. Q and E turn the view.',
  );
  renderer.domElement.tabIndex = 0;

  const scene = new Scene();
  const view = createCamera();
  const { camera } = view;

  const hemi = new HemisphereLight();
  const sun = new DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(hemi, sun, sun.target);
  const shadowCam = sun.shadow.camera;
  shadowCam.near = 0.5;
  shadowCam.far = 120;

  const ringMaterial = (opacity: number) =>
    new MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity,
      depthWrite: false,
      side: DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  const highlight = new Mesh(ringGeometry(), ringMaterial(0.95));
  highlight.visible = false;
  // A fainter ring under the mouse, so a click's tile is known before it is made.
  const hovered = new Mesh(ringGeometry(), ringMaterial(0.45));
  hovered.visible = false;
  scene.add(highlight, hovered);

  const time = { value: 0 };
  const terrainCache: TerrainCache = new Map();
  let land: Land | null = null;
  let tilesNow: Tile[] = [];
  let frontierNow: [number, number][] = [];
  let seasonNow: Season = 'summer';
  let frontierSet = new Set<string>();
  let terrainOf = new Map<string, Terrain>();
  let landMeshes: (Mesh | InstancedMesh)[] = [];
  let padKey = '';
  let placed: Placed[] = [];
  let idleNow: boolean[] = [];
  let plansNow: PlanView[] = [];
  let stockNow: Record<Resource, number> = { wood: 0, stone: 0, food: 0, supplies: 0 };
  let findsNow: Find[] = [];
  let chosen: { x: number; y: number } | null = null;
  let hoverTile: { x: number; y: number } | null = null;
  let center = new Vector3();
  let hour = 8;

  /** Height of the ground or water a ring or marker sits on; the mist lies at 0. */
  const groundAt = (x: number, z: number) =>
    land && land.inside(x, z) >= 0.5 ? land.surface(x, z) : 0;
  const screenOf = (x: number, y: number) => view.screenOf(x, y, groundAt(x, y));

  /** Lays a ring on the ground around a cell's centre. */
  function shapeRing(mesh: Mesh, tile: { x: number; y: number }) {
    const pos = mesh.geometry.getAttribute('position') as BufferAttribute;
    const onLand = !!land?.revealed(tile.x, tile.y);
    for (let i = 0; i < RING_SEGMENTS; i++) {
      const a = (i / RING_SEGMENTS) * Math.PI * 2;
      RING_RADII.forEach((r, k) => {
        const x = tile.x + Math.cos(a) * r;
        const z = tile.y + Math.sin(a) * r;
        pos.setXYZ(i * 3 + k, x, (onLand ? groundAt(x, z) : 0) + 0.02, z);
      });
    }
    pos.needsUpdate = true;
    mesh.geometry.computeBoundingSphere();
  }

  // Drawing: on request, and for moving water while the page shows and motion is allowed.
  let frames = 0;
  let queued = false;
  let dirty = false;
  let lastDraw = 0;
  const flowing = () =>
    (moving || walkersNow.length > 0) &&
    !document.hidden &&
    !document.documentElement.classList.contains('reduce-motion');
  function frame(t: number) {
    queued = false;
    if (walkersNow.length && flowing()) placeWalkers();
    if (dirty || (flowing() && t - lastDraw >= 1000 / FPS - 2)) {
      lastDraw = t;
      time.value = t / 1000;
      renderer.render(scene, camera);
      // Lets end-to-end tests wait for a fresh frame.
      renderer.domElement.dataset.frames = String(++frames);
      if (dirty)
        renderer.domElement.dataset.calls = `${renderer.info.render.calls} ${renderer.info.render.triangles}`;
      dirty = false;
    }
    if (flowing()) schedule();
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  function requestRender() {
    dirty = true;
    renderer.shadowMap.needsUpdate = true;
    schedule();
  }

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    view.resize(w, h);
    requestRender();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  /** The revealed or frontier cell under a pixel, or null. */
  function cellAt(px: number, py: number): { x: number; y: number } | null {
    if (!land) return null;
    const { from, dir } = view.rayAt(px, py);
    const hit = pick(land, from, dir);
    const ok = hit.land
      ? (x: number, y: number) => land!.revealed(x, y)
      : (x: number, y: number) => frontierSet.has(key(x, y));
    let best: { x: number; y: number } | null = null;
    let near = hit.land ? Infinity : MIST_REACH;
    const [rx, rz] = [Math.round(hit.x), Math.round(hit.z)];
    for (let y = rz - 1; y <= rz + 1; y++)
      for (let x = rx - 1; x <= rx + 1; x++) {
        const d = Math.hypot(x - hit.x, y - hit.z);
        if (d < near && ok(x, y)) [best, near] = [{ x, y }, d];
      }
    return best;
  }

  const hoverAt = (tile: { x: number; y: number } | null) => {
    renderer.domElement.style.cursor = tile ? 'pointer' : '';
    if (tile?.x === hoverTile?.x && tile?.y === hoverTile?.y) return;
    hoverTile = tile;
    hovered.visible = tile !== null;
    if (tile) shapeRing(hovered, tile);
    requestRender();
  };

  /** Pans the view by (across, shift) pixels, over a few frames unless motion is reduced. */
  function glide(across: number, shift: number, instant = false) {
    if (!shift && !across) return;
    const still = instant || document.documentElement.classList.contains('reduce-motion');
    const steps = still ? 1 : 12;
    let done = 0;
    const step = () => {
      view.pan(-across / steps, -shift / steps);
      requestRender();
      if (++done < steps) requestAnimationFrame(step);
    };
    step();
  }

  /** Glides, only as far as needed, until a tile shows inside a box of the screen. */
  function keepInView(
    tile: { x: number; y: number },
    { top, bottom, left, right }: { top: number; bottom: number; left: number; right: number },
  ) {
    const { x, y } = screenOf(tile.x, tile.y);
    const shift = y > bottom ? y - bottom : y < top ? y - top : 0;
    const across = x > right ? x - right : x < left ? x - left : 0;
    glide(across, shift);
  }

  /** Turns the view to `yaw` now; the sun turns with it, so every view is lit alike. */
  function setYaw(yaw: number) {
    view.setYaw(yaw);
    placeSun();
    faceBulbs();
    requestRender();
  }
  /** Turns the view by `by` and on to the nearest eighth, gliding unless motion is reduced. */
  function turn(by: number) {
    const from = view.yaw;
    const to = Math.round((from + by) / EIGHTH) * EIGHTH;
    const steps = document.documentElement.classList.contains('reduce-motion') ? 1 : TURN_FRAMES;
    let done = 0;
    const step = () => {
      const k = ++done / steps;
      setYaw(from + (to - from) * (1 - (1 - k) ** 2));
      if (done < steps) requestAnimationFrame(step);
    };
    step();
  }

  attachInput(renderer.domElement, {
    pan(dx, dy) {
      view.pan(dx, dy);
      requestRender();
    },
    zoomAt(factor, px, py) {
      view.zoomAt(factor, px, py);
      requestRender();
    },
    twist: (angle) => setYaw(view.yaw + angle),
    twistEnd: () => turn(0),
    tap: (px, py) => onTap(cellAt(px, py)),
    hover(px, py) {
      keyed = false;
      hoverAt(cellAt(px, py));
    },
    leave: () => hoverAt(null),
  });
  // Arrow keys or WASD look around and + or - zoom, while nothing else has the focus.
  const KEY_PAN: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    a: [-1, 0],
    ArrowRight: [1, 0],
    d: [1, 0],
    ArrowUp: [0, -1],
    w: [0, -1],
    ArrowDown: [0, 1],
    s: [0, 1],
  };
  // With the map focused, the arrows move the hover ring a tile at a time and Enter opens
  // it. The step is the neighbour that shows most nearly in the arrow's direction.
  const canvas = renderer.domElement;
  let cursor = { x: 0, y: 0 };
  const ARROWS: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  const NEIGHBOURS = [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dy) => [dx, dy] as const));
  const onLand = (t: { x: number; y: number }) =>
    !!land?.revealed(t.x, t.y) || frontierSet.has(key(t.x, t.y));
  // The ring shows for keyboard focus only: a tap or click also focuses the canvas.
  let keyed = false;
  const showCursor = () => {
    const middle = cellAt(container.clientWidth / 2, container.clientHeight / 2);
    cursor = chosen ?? middle ?? { x: 0, y: 0 };
    keyed = true;
    hoverAt(cursor);
  };
  canvas.addEventListener('focus', () => canvas.matches(':focus-visible') && showCursor());
  canvas.addEventListener('blur', () => {
    keyed = false;
    hoverAt(null);
  });
  canvas.addEventListener('keydown', (e) => {
    const arrow = ARROWS[e.key];
    if (!keyed && (arrow || e.key === 'Enter' || e.key === ' ')) showCursor();
    else if (e.key === 'Enter' || e.key === ' ') onTap(cursor);
    else if (arrow) {
      const at = screenOf(cursor.x, cursor.y);
      const score = ([dx, dy]: readonly [number, number]) => {
        const p = screenOf(cursor.x + dx, cursor.y + dy);
        const [sx, sy] = [p.x - at.x, p.y - at.y];
        return (sx * arrow[0] + sy * arrow[1]) / (Math.hypot(sx, sy) || 1);
      };
      const [dx, dy] = NEIGHBOURS.filter(([dx, dy]) =>
        onLand({ x: cursor.x + dx, y: cursor.y + dy }),
      ).reduce((a, b) => (score(b) > score(a) ? b : a), [0, 0] as const);
      cursor = { x: cursor.x + dx, y: cursor.y + dy };
      hoverAt(cursor);
      keepInView(cursor, {
        top: 120,
        bottom: container.clientHeight - 120,
        left: 120,
        right: container.clientWidth - 120,
      });
    } else return;
    e.preventDefault();
  });
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target !== document.body && e.target !== canvas) return;
    if (e.key === 'q' || e.key === 'e') turn(e.key === 'e' ? EIGHTH : -EIGHTH);
    else if (e.target !== document.body) return;
    else if (KEY_PAN[e.key]) glide(KEY_PAN[e.key]![0] * 120, KEY_PAN[e.key]![1] * 120);
    else if (e.key === '+' || e.key === '=' || e.key === '-') {
      view.zoomAt(
        e.key === '-' ? 0.8 : 1.25,
        container.clientWidth / 2,
        container.clientHeight / 2,
      );
      requestRender();
    } else return;
    e.preventDefault();
  });

  /** The turn that points a +z-facing model at a neighbouring water tile, sides first. */
  const towardWater = (x: number, y: number) => {
    const ways = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ];
    const way = ways.find(([dx, dy]) => terrainOf.get(key(x + dx!, y + dy!)) === 'water');
    return way ? Math.atan2(way[0]!, way[1]!) : 0;
  };
  /** A building's turn: docks face the water, the rest a seeded quarter turn and a little. */
  const turnOf = (b: Placed) =>
    b.type === 'dock'
      ? towardWater(b.x, b.y)
      : Math.floor(hash2(seed + 101, b.x, b.y) * 4) * (Math.PI / 2) +
        (hash2(seed + 102, b.x, b.y) - 0.5) * 2 * TURN_WOBBLE;
  /** Where a building stands: on its pad, or at the old waterline for one on water. */
  const baseOf = (b: Placed) =>
    terrainOf.get(key(b.x, b.y)) === 'water' || !land ? 0 : land.ground(b.x, b.y);
  /** A point at (dx, h, dz) from a building's centre, turned with it. */
  const around = (b: Placed, [dx, h, dz]: readonly [number, number, number], turn: number) => ({
    x: b.x + dx * Math.cos(turn) + dz * Math.sin(turn),
    y: h,
    z: b.y - dx * Math.sin(turn) + dz * Math.cos(turn),
  });

  const buildingMaterial = solid(new MeshLambertMaterial({ vertexColors: true }));
  /** Replaces an instanced mesh with a larger one of the same kind. */
  const grow = (mesh: InstancedMesh, size: number) => {
    scene.remove(mesh);
    mesh.dispose();
    const next = new InstancedMesh(mesh.geometry, mesh.material as Material, size);
    next.count = 0;
    next.frustumCulled = false;
    next.visible = mesh.visible;
    next.castShadow = mesh.castShadow;
    scene.add(next);
    return next;
  };
  const empty = (geometry: BufferGeometry, material: Material) => {
    const mesh = new InstancedMesh(geometry, material, 16);
    mesh.count = 0;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  // Figures cast no shadow: too small to show one, and it would cost a draw call.
  let workers = empty(models.helper(), buildingMaterial);
  // Find markers glow a little, so they still show at night.
  let marks = empty(
    models.findMarker(),
    new MeshLambertMaterial({ vertexColors: true, emissive: P.light, emissiveIntensity: 0.7 }),
  );
  let markers = empty(
    new OctahedronGeometry(0.07),
    new MeshLambertMaterial({ color: P.idle, emissive: P.idle, emissiveIntensity: 0.25 }),
  );
  // Night lights: a warm pool on the ground and a soft glow at the window or flame.
  const glow = (opacity: number) =>
    new MeshBasicMaterial({
      map: radialTexture(),
      color: P.light,
      transparent: true,
      opacity,
      blending: AdditiveBlending,
      depthWrite: false,
    });
  let pools = empty(new PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), glow(0));
  let bulbs = empty(new PlaneGeometry(0.42, 0.42), glow(0));
  let lit: { x: number; y: number; z: number }[] = [];
  const buildingGeometry = new Map<Placed['type'], BufferGeometry>();
  let buildingMeshes: InstancedMesh[] = [];
  let findMeshes: Mesh[] = [];
  // A plan is its building drawn faint, rising inside a scaffold of poles.
  const ghostMaterial = new MeshLambertMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  let ghostMeshes: InstancedMesh[] = [];
  let poles = empty(models.pole(), buildingMaterial);
  poles.castShadow = true;
  // One mesh of pieces for each resource's piles.
  const piles = Object.fromEntries(
    RESOURCES.map((res) => {
      const mesh = empty(models.pieces[res].model(), buildingMaterial);
      mesh.castShadow = mesh.receiveShadow = true;
      return [res, mesh];
    }),
  ) as Record<Resource, InstancedMesh>;
  const findGeometry = new Map<keyof typeof models.findModels, BufferGeometry>();
  // Scouts walking: where each is follows from the game clock, carried on between updates.
  let walkersNow: Walker[] = [];
  let walkClock = { game: 0, real: 0 };
  let scouts = empty(models.helper(), buildingMaterial);
  scouts.castShadow = true;
  function placeWalkers() {
    const now = walkClock.game + (performance.now() - walkClock.real) / 1000;
    if (walkersNow.length > scouts.instanceMatrix.count)
      scouts = grow(scouts, walkersNow.length * 2);
    walkersNow.forEach((w, i) => {
      const last = w.path.length - 1;
      const d = Math.max(0, (now - w.left) * SCOUT.speed);
      // Out along the way, then back along it.
      const at = Math.max(0, Math.min(last, d <= last ? d : 2 * last - d));
      const k = Math.min(last, Math.floor(at));
      const [ax, az] = w.path[k]!;
      const [bx, bz] = w.path[Math.min(last, k + 1)]!;
      const x = ax + (bx - ax) * (at - k);
      const z = az + (bz - az) * (at - k);
      dummy.position.set(x, groundAt(x, z), z);
      dummy.rotation.set(0, Math.atan2(bx - ax, bz - az) + (d > last ? Math.PI : 0), 0);
      // Twice a helper's size, so a scout out in the open is easy to follow.
      dummy.scale.setScalar(2);
      dummy.updateMatrix();
      scouts.setMatrixAt(i, dummy.matrix);
    });
    dummy.scale.setScalar(1);
    scouts.count = walkersNow.length;
    scouts.instanceMatrix.needsUpdate = true;
  }
  const dummy = new Object3D();
  const up = new Vector3(0, 1, 0);

  function placeSun() {
    lightDirection(hour, sun.position)
      .applyAxisAngle(up, view.yaw - START_YAW)
      .multiplyScalar(40)
      .add(center);
    sun.target.position.copy(center);
  }

  /** Turns each window's glow to face the camera. */
  function faceBulbs() {
    lit.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.copy(camera.rotation);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);
    });
    bulbs.instanceMatrix.needsUpdate = true;
  }

  function buildLand() {
    for (const mesh of landMeshes) {
      scene.remove(mesh);
      mesh.geometry.dispose();
      if (mesh instanceof InstancedMesh) mesh.dispose();
    }
    terrainOf = new Map(tilesNow.map((t) => [key(t.x, t.y), t.terrain]));
    frontierSet = new Set(frontierNow.map(([x, y]) => key(x, y)));
    const pads = [...placed, ...plansNow].filter(
      (b) => terrainOf.has(key(b.x, b.y)) && terrainOf.get(key(b.x, b.y)) !== 'water',
    );
    padKey = pads
      .map((b) => key(b.x, b.y))
      .sort()
      .join(' ');
    land = createLand({ seed, origin, tiles: tilesNow, pads, season: seasonNow });
    const meshes = buildTerrain(land, seasonNow, terrainCache);
    const ground = new Mesh(meshes.ground, solid(new MeshLambertMaterial({ vertexColors: true })));
    ground.receiveShadow = true;
    const walls = new Mesh(meshes.walls, solid(new MeshLambertMaterial({ vertexColors: true })));
    const water = new Mesh(meshes.water, waterMaterial(time));
    water.receiveShadow = true;
    const props = layout(seed, land, tilesNow, frontierNow, seasonNow);
    landMeshes = [ground, walls, water, ...props.batches.map(instanced)];
    scene.add(...landMeshes);

    center = props.center;
    shadowCam.left = shadowCam.bottom = -props.radius;
    shadowCam.right = shadowCam.top = props.radius;
    shadowCam.updateProjectionMatrix();
    placeSun();
    view.setBounds(land.bounds);
    placeBuildings();
    placeFinds();
    if (chosen) shapeRing(highlight, chosen);
    if (hoverTile) shapeRing(hovered, hoverTile);
  }

  function placeFinds() {
    for (const mesh of findMeshes) {
      scene.remove(mesh);
      if (mesh instanceof InstancedMesh) mesh.dispose();
      else mesh.geometry.dispose();
    }
    const geometryOf = (type: keyof typeof models.findModels) => {
      let geometry = findGeometry.get(type);
      if (!geometry) findGeometry.set(type, (geometry = models.findModels[type]()));
      return geometry;
    };
    // Sights are many kinds, each seldom: one merged mesh each for the clear and the faint
    // keeps them to two draw calls. A glimpse in the mist stands a little raised, to show.
    const sights = findsNow.filter((f) => f.kind in SIGHTS);
    const merged = [false, true].flatMap((faint) => {
      const parts = sights
        .filter((f) => !!f.faint === faint)
        .map((f) =>
          geometryOf(f.kind)
            .clone()
            .translate(f.x, faint ? 0.25 : groundAt(f.x, f.y), f.y),
        );
      if (!parts.length) return [];
      const mesh = new Mesh(mergeGeometries(parts), faint ? ghostMaterial : buildingMaterial);
      mesh.receiveShadow = true;
      return [mesh];
    });
    const byKind = new Map<string, Find[]>();
    for (const f of findsNow) {
      if (f.kind in SIGHTS) continue;
      byKind.set(f.kind, [...(byKind.get(f.kind) ?? []), f]);
    }
    const spots: [number, number, number][] = [];
    findMeshes = [...byKind].map(([kind, list]) => {
      const type = kind as keyof typeof models.findModels;
      const mesh = new InstancedMesh(geometryOf(type), buildingMaterial, list.length);
      // Trees and peaks fill a tile's middle, so a find there sits at the front corner.
      const aside = type === 'berries' || type === 'cairn' ? 0.26 : 0;
      list.forEach((f, i) => {
        const [x, z] = [f.x + aside, f.y + aside];
        const y = groundAt(x, z);
        // A searched site stays drawn, without the marker that asks to be searched.
        if (!f.searched) spots.push([x, y, z]);
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      // Small props: a shadow barely shows and would cost a draw call per kind.
      mesh.receiveShadow = true;
      return mesh;
    });
    findMeshes.push(...merged);
    if (findMeshes.length) scene.add(...findMeshes);
    if (spots.length > marks.instanceMatrix.count) marks = grow(marks, spots.length * 2);
    spots.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      marks.setMatrixAt(i, dummy.matrix);
    });
    marks.count = spots.length;
    marks.instanceMatrix.needsUpdate = true;
  }

  function placeBuildings() {
    for (const mesh of buildingMeshes) {
      scene.remove(mesh);
      mesh.dispose();
    }
    const marked = placed.filter((_, i) => idleNow[i]);
    if (marked.length > markers.instanceMatrix.count) markers = grow(markers, marked.length * 2);
    marked.forEach((b, i) => {
      dummy.position.set(b.x, baseOf(b) + 0.78, b.y);
      dummy.rotation.set(0, Math.PI / 4, 0);
      dummy.updateMatrix();
      markers.setMatrixAt(i, dummy.matrix);
    });
    markers.count = marked.length;
    markers.instanceMatrix.needsUpdate = true;
    // Helpers stand at the buildings they staff, on the ground there.
    const spots = placed.flatMap((b, i) => {
      const need = BUILDINGS[b.type].workers;
      if (!need || idleNow[i]) return [];
      const t = turnOf(b);
      const water = terrainOf.get(key(b.x, b.y)) === 'water';
      return (WORK_SPOTS[b.type] ?? [WORK_SPOT]).slice(0, need).map((spot) => {
        const p = around(b, spot, t);
        return { ...p, y: p.y + (water ? 0 : groundAt(p.x, p.z)) };
      });
    });
    if (spots.length > workers.instanceMatrix.count) workers = grow(workers, spots.length * 2);
    spots.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      workers.setMatrixAt(i, dummy.matrix);
    });
    workers.count = spots.length;
    workers.instanceMatrix.needsUpdate = true;
    lit = placed.flatMap((b) => {
      const l = LIGHTS[b.type];
      if (!l) return [];
      const p = around(b, l, turnOf(b));
      return [{ ...p, y: baseOf(b) + l[1] * tall(b) }];
    });
    if (lit.length > pools.instanceMatrix.count) {
      pools = grow(pools, lit.length * 2);
      bulbs = grow(bulbs, lit.length * 2);
    }
    lit.forEach((p, i) => {
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(p.x, groundAt(p.x, p.z) + 0.012, p.z);
      dummy.updateMatrix();
      pools.setMatrixAt(i, dummy.matrix);
    });
    faceBulbs();
    pools.count = bulbs.count = lit.length;
    pools.instanceMatrix.needsUpdate = true;
    const byType = new Map<Placed['type'], Placed[]>();
    for (const b of placed) byType.set(b.type, [...(byType.get(b.type) ?? []), b]);
    buildingMeshes = [...byType].map(([type, list]) => {
      let geometry = buildingGeometry.get(type);
      if (!geometry) buildingGeometry.set(type, (geometry = models.buildingModels[type]()));
      const mesh = new InstancedMesh(geometry, buildingMaterial, list.length);
      list.forEach((b, i) => {
        dummy.position.set(b.x, baseOf(b), b.y);
        dummy.rotation.set(0, turnOf(b), 0);
        dummy.scale.set(1, tall(b), 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      // The helper object is shared, and nothing else is ever stretched.
      dummy.scale.set(1, 1, 1);
      mesh.castShadow = mesh.receiveShadow = true;
      return mesh;
    });
    if (buildingMeshes.length) scene.add(...buildingMeshes);
    placePlans();
    placePiles();
  }

  /** Each plan's building, faint and as tall as its progress, inside four poles. */
  function placePlans() {
    for (const mesh of ghostMeshes) {
      scene.remove(mesh);
      mesh.dispose();
    }
    const byType = new Map<Placed['type'], PlanView[]>();
    for (const p of plansNow) byType.set(p.type, [...(byType.get(p.type) ?? []), p]);
    ghostMeshes = [...byType].map(([type, list]) => {
      let geometry = buildingGeometry.get(type);
      if (!geometry) buildingGeometry.set(type, (geometry = models.buildingModels[type]()));
      const mesh = new InstancedMesh(geometry, ghostMaterial, list.length);
      list.forEach((p, i) => {
        dummy.position.set(p.x, baseOf(p), p.y);
        dummy.rotation.set(0, turnOf(p), 0);
        dummy.scale.set(1, Math.max(0.12, p.progress), 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      dummy.scale.set(1, 1, 1);
      return mesh;
    });
    if (ghostMeshes.length) scene.add(...ghostMeshes);
    const corners = plansNow.flatMap((p) =>
      [
        [-0.28, 0, -0.28],
        [0.28, 0, -0.28],
        [-0.28, 0, 0.28],
        [0.28, 0, 0.28],
      ].map((c) => {
        const at = around(p, c as [number, number, number], turnOf(p));
        return { ...at, y: baseOf(p) };
      }),
    );
    if (corners.length > poles.instanceMatrix.count) {
      poles = grow(poles, corners.length * 2);
      poles.castShadow = true;
    }
    corners.forEach((c, i) => {
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);
    });
    poles.count = corners.length;
    poles.instanceMatrix.needsUpdate = true;
  }

  /** Stock where it is kept: a pile at each store and producer, sized by how full it is. */
  function placePiles() {
    const spots: Record<Resource, Matrix4[]> = { wood: [], stone: [], food: [], supplies: [] };
    for (const b of placed) {
      // Buildings on the water keep nothing on deck.
      if (terrainOf.get(key(b.x, b.y)) === 'water') continue;
      const t = turnOf(b);
      for (const [res, spot] of pilesOf(b.type)) {
        const { across, up } = models.pieces[res];
        const layout: [number, number][] = [
          [0, 0],
          [-across, 0],
          [across, 0],
          [-across / 2, up],
          [across / 2, up],
          [0, up * 2],
        ];
        for (const [dz, dy] of layout.slice(0, PILE_PIECES[stockNow[res]])) {
          const p = around(b, [spot[0], 0, spot[2] + dz], t);
          dummy.position.set(p.x, baseOf(b) + dy, p.z);
          dummy.rotation.set(0, t, 0);
          dummy.updateMatrix();
          spots[res].push(dummy.matrix.clone());
        }
      }
    }
    for (const res of RESOURCES) {
      if (spots[res].length > piles[res].instanceMatrix.count) {
        piles[res] = grow(piles[res], spots[res].length * 2);
        piles[res].castShadow = piles[res].receiveShadow = true;
      }
      spots[res].forEach((m, i) => piles[res].setMatrixAt(i, m));
      piles[res].count = spots[res].length;
      piles[res].instanceMatrix.needsUpdate = true;
    }
  }

  return {
    screenOf,
    keepInView,
    centerOn(tile, instant) {
      const { x, y } = screenOf(tile.x, tile.y);
      glide(x - container.clientWidth / 2, y - container.clientHeight / 2, instant);
    },
    setLand(tiles, frontier, season) {
      tilesNow = tiles;
      frontierNow = frontier;
      seasonNow = season;
      buildLand();
      requestRender();
    },
    setFinds(finds) {
      findsNow = finds;
      if (land) placeFinds();
      requestRender();
    },
    setWalkers(walkers, time) {
      walkersNow = walkers;
      walkClock = { game: time, real: performance.now() };
      placeWalkers();
      requestRender();
      if (walkers.length && flowing()) schedule();
    },
    setShadows(on) {
      sun.castShadow = on;
      requestRender();
    },
    setBuildings(buildings, idle, plans) {
      placed = buildings;
      idleNow = idle;
      plansNow = plans;
      if (!land) return;
      // Building or planning on new ground flattens a pad there, so the land is drawn again.
      const pads = [...buildings, ...plans]
        .filter((b) => terrainOf.has(key(b.x, b.y)) && terrainOf.get(key(b.x, b.y)) !== 'water')
        .map((b) => key(b.x, b.y));
      if (pads.sort().join(' ') !== padKey) buildLand();
      else placeBuildings();
      requestRender();
    },
    setStock(sizes) {
      stockNow = sizes;
      if (land) placePiles();
      requestRender();
    },
    setHour(h) {
      hour = h;
      const l = lightingAt(hour);
      sun.color.copy(l.sun);
      sun.intensity = l.sunIntensity;
      placeSun();
      hemi.color.copy(l.hemiSky);
      hemi.groundColor.copy(l.hemiGround);
      hemi.intensity = l.hemiIntensity;
      const g = glowAt(hour);
      (pools.material as MeshBasicMaterial).opacity = 0.45 * g;
      (bulbs.material as MeshBasicMaterial).opacity = 0.95 * g;
      pools.visible = bulbs.visible = g > 0;
      // Workers go home when the lights come on.
      workers.visible = g < 0.5;
      container.style.background = `linear-gradient(#${l.skyTop.getHexString()}, #${l.skyBottom.getHexString()})`;
      requestRender();
    },
    select(tile) {
      chosen = tile;
      highlight.visible = tile !== null;
      if (tile) shapeRing(highlight, tile);
      requestRender();
    },
  };
}

function instanced({ geometry, material, matrices, colors, castShadow }: Batch): InstancedMesh {
  const mesh = new InstancedMesh(geometry, material, matrices.length);
  matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
  colors.forEach((c, i) => mesh.setColorAt(i, c));
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

/** The props on the land, as instance batches: trees, rocks, glints, roots and the mist. */
function layout(
  seed: number,
  land: Land,
  tiles: Tile[],
  frontier: [number, number][],
  season: Season,
) {
  const C = SEASON_COLORS[season];
  const smooth = solid(new MeshLambertMaterial({ vertexColors: true }));
  const faceted = solid(new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  const batch = (geometry: BufferGeometry, material = smooth, castShadow = false): Batch => ({
    geometry,
    material,
    matrices: [],
    colors: [],
    castShadow,
  });
  const trunks = batch(models.trunk(), smooth, true);
  const round = batch(models.crown(), smooth, true);
  const pines = batch(models.pineCrown(), smooth, true);
  const peaks = batch(models.peak(), faceted, true);
  const stones = batch(models.rocks(), faceted, true);
  const glints = batch(models.glint());
  const roots = batch(models.root());
  // A soft bank of mist over the frontier, lit like the land so it dims at night. It draws
  // only where no land was drawn, so mist in front of the island never veils its cliffs.
  const mist = batch(
    new PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new MeshLambertMaterial({
      map: radialTexture(),
      color: '#FFFFFF',
      emissive: '#DDE7EE',
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: NotEqualStencilFunc,
    }),
  );

  const dummy = new Object3D();
  const put = (
    b: Batch,
    x: number,
    y: number,
    z: number,
    rot = 0,
    s = 1,
    sy = s,
    lean = 0,
    way = 0,
  ) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(lean * Math.cos(way), rot, lean * Math.sin(way));
    dummy.scale.set(s, sy, s);
    dummy.updateMatrix();
    b.matrices.push(dummy.matrix.clone());
  };

  for (const [x, y] of frontier) {
    const r = (n: number) => hash2(seed + 300 + n, x, y);
    // A broad low puff and a smaller one above it, so the bank has some depth.
    put(
      mist,
      x + (r(0) - 0.5) * 0.5,
      0.01 + 0.03 * r(1),
      y + (r(2) - 0.5) * 0.5,
      r(3) * 6.28,
      2.2 + 0.6 * r(4),
      1,
    );
    put(
      mist,
      x + (r(5) - 0.5) * 0.6,
      0.12 + 0.06 * r(6),
      y + (r(7) - 0.5) * 0.6,
      r(8) * 6.28,
      1.3 + 0.5 * r(9),
      1,
    );
  }
  const open = new Set(tiles.map((t) => `${t.x},${t.y}`));
  const center = new Vector3();
  const plain = new Color(1, 1, 1);

  for (const { x, y, terrain: kind } of tiles) {
    const r = (n: number) => hash2(seed + n, x, y);
    center.x += x / tiles.length;
    center.z += y / tiles.length;
    const h = land.ground(x, y);

    const edge = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ].some(([dx, dy]) => !open.has(`${x + dx!},${y + dy!}`));
    if (edge) put(roots, x, -0.96, y, r(1) * 6.28, 1, 0.35 + 0.75 * r(1));

    if (kind === 'forest') {
      // Three or four trees, one to a quarter of the cell, jittered so some lean past its edge.
      const skip = r(2) < 0.45 ? -1 : Math.floor(r(3) * 4);
      [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].forEach(([qx, qz], i) => {
        if (i === skip) return;
        const tx = x + qx! * 0.22 + (r(4 + i) - 0.5) * 0.36;
        const tz = y + qz! * 0.22 + (r(8 + i) - 0.5) * 0.36;
        const gy = land.ground(tx, tz);
        if (land.inside(tx, tz) < 0.56 || gy < WATER_LEVEL + 0.03) return;
        const s = 0.8 + 0.35 * r(12 + i);
        const pine = r(16 + i) < 0.45;
        const lean = r(20 + i) < 0.25 ? 0.14 : 0.03;
        const way = r(24 + i) * 6.28;
        put(trunks, tx, gy - 0.02, tz, 0, s * (pine ? 0.8 : 1), s * (pine ? 0.8 : 1), lean, way);
        put(pine ? pines : round, tx, gy - 0.02, tz, r(28 + i) * 6.28, s, s, lean, way);
        const hue = pine ? C.pine : C.crowns[Math.floor(r(32 + i) * C.crowns.length)]!;
        (pine ? pines : round).colors.push(new Color(hue).multiplyScalar(0.94 + 0.12 * r(36 + i)));
      });
    } else if (kind === 'rock') {
      // Peaks crown the summits of the rock in sight, even where hidden rock beyond rises
      // higher; lower rock gets a few boulders or stays bare.
      const summit = [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ].every(
        ([dx, dy]) =>
          !open.has(`${x + dx!},${y + dy!}`) || land.ground(x + dx!, y + dy!) <= h + 0.01,
      );
      if (summit) put(peaks, x, h - 0.04, y, r(3) * 6.28, 0.62 + 0.15 * r(4));
      else if (r(2) < 0.5)
        put(
          stones,
          x + (r(5) - 0.5) * 0.3,
          land.ground(x, y) - 0.02,
          y + (r(6) - 0.5) * 0.3,
          r(3) * 6.28,
          0.8 + 0.3 * r(4),
        );
    } else if (kind === 'water' && r(2) < 0.7) {
      const [gx, gz] = [x + (r(3) - 0.5) * 0.5, y + (r(4) - 0.5) * 0.5];
      if (land.ground(gx, gz) < WATER_LEVEL - 0.04 && land.inside(gx, gz) > 0.6)
        put(glints, gx, WATER_LEVEL + 0.004, gz, 0.3, 0.8 + 0.4 * r(5));
    }
  }

  const all = [mist, roots, trunks, round, pines, peaks, stones, glints];
  // Every batch gets instance colours so all share one material setup; props stay as painted.
  for (const b of all) while (b.colors.length < b.matrices.length) b.colors.push(plain);
  const radius = Math.max(...tiles.map((t) => Math.hypot(t.x - center.x, t.y - center.z))) + 1.5;
  return { batches: all.filter((b) => b.matrices.length > 0), center, radius };
}

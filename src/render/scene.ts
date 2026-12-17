import {
  AdditiveBlending,
  type BufferGeometry,
  CanvasTexture,
  OctahedronGeometry,
  PlaneGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NotEqualStencilFunc,
  Object3D,
  ReplaceStencilOp,
  PCFSoftShadowMap,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { BUILDINGS } from '../sim/buildings';
import { hash2 } from '../sim/hash';
import type { Placed } from '../sim/state';
import type { Season } from '../sim/time';
import { key, type Terrain, type Tile } from '../sim/world';
import { createCamera } from './camera';
import { attachInput } from './input';
import { glowAt, lightDirection, lightingAt } from './lighting';
import * as models from './models';
import { PALETTE as P, SEASON_COLORS } from './palette';

const WATER_DEPTH = -0.06;
/** Where a building's light sits at night, from the tile centre: x, height, z. */
/** A raised landmark stands this much taller per level, up to five levels' worth. */
const tall = (b: Placed) => 1 + 0.12 * Math.min((b.level ?? 1) - 1, 5);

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

/** A white disc fading out to its edge, for glows. */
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
/** Frontier tiles sit a little below the land, faint, so they read as not yet known. */
const FRONTIER_DEPTH = -0.03;
/** The four sides of a tile: step to the neighbour, and the turn that faces a +z wall that way. */
const SIDES = [
  [0, 1, 0],
  [1, 0, Math.PI / 2],
  [0, -1, Math.PI],
  [-1, 0, -Math.PI / 2],
] as const;
const LIP: Record<Terrain, string> = {
  grass: P.grassLip,
  forest: P.grassLip,
  sand: P.sand,
  rock: P.rockShade,
  water: P.water,
};

interface Batch {
  geometry: BufferGeometry;
  material: Material;
  matrices: Matrix4[];
  colors: Color[];
  castShadow: boolean;
}

export interface WorldView {
  /** Redraws the land. Call when revealed land changes. */
  setLand(tiles: Tile[], frontier: [number, number][], season: Season): void;
  setHour(hour: number): void;
  /** Redraws the buildings, with a grey marker over each idle one. Call when either changes. */
  setBuildings(buildings: Placed[], idle: boolean[]): void;
  setShadows(on: boolean): void;
  /** Draws the finds not yet searched on explored land. */
  setFinds(
    finds: { x: number; y: number; kind: keyof typeof models.findModels; searched?: boolean }[],
  ): void;
  /** Highlights a tile, or nothing. */
  select(tile: { x: number; y: number } | null): void;
  /** Where a tile shows on the canvas, in CSS pixels. */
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
 * Draws the world into `container`, redrawing only when something changes. `onTap` gets the
 * revealed or frontier tile that was tapped, or null for empty sky.
 */
export function createScene(
  container: HTMLElement,
  seed: number,
  onTap: (tile: { x: number; y: number } | null) => void,
): WorldView {
  // The stencil lets frontier panes draw only where no land was drawn (see `ghost`).
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, stencil: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  container.append(renderer.domElement);
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute(
    'aria-label',
    'Your island. Tap a tile to select it, or use the arrow keys and Enter.',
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

  const highlight = new Mesh(models.frame(0.08), new MeshBasicMaterial({ color: 0xffffff }));
  highlight.visible = false;
  scene.add(highlight);
  // A fainter frame under the mouse, so a click's tile is known before it is made.
  const hovered = new Mesh(
    highlight.geometry,
    new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }),
  );
  hovered.visible = false;
  scene.add(hovered);
  let hoverKey = '';
  const hoverAt = (tile: { x: number; y: number } | null) => {
    const k = tile ? key(tile.x, tile.y) : '';
    renderer.domElement.style.cursor = tile ? 'pointer' : '';
    if (k === hoverKey) return;
    hoverKey = k;
    hovered.visible = tile !== null;
    if (tile) hovered.position.set(tile.x, (height.get(k) ?? 0) + 0.01, tile.y);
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
    const { x, y } = view.screenOf(tile.x, tile.y);
    const shift = y > bottom ? y - bottom : y < top ? y - top : 0;
    const across = x > right ? x - right : x < left ? x - left : 0;
    glide(across, shift);
  }

  let frames = 0;
  let queued = false;
  function requestRender() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      renderer.render(scene, camera);
      // Lets end-to-end tests wait for a fresh frame.
      renderer.domElement.dataset.frames = String(++frames);
      renderer.domElement.dataset.calls = `${renderer.info.render.calls} ${renderer.info.render.triangles}`;
    });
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

  let center = new Vector3();
  let hour = 8;
  let height = new Map<string, number>();
  let terrainOf = new Map<string, Terrain>();
  let landMeshes: InstancedMesh[] = [];
  attachInput(renderer.domElement, {
    pan(dx, dy) {
      view.pan(dx, dy);
      requestRender();
    },
    zoomAt(factor, px, py) {
      view.zoomAt(factor, px, py);
      requestRender();
    },
    tap(px, py) {
      const tile = view.tileAt(px, py);
      onTap(height.has(key(tile.x, tile.y)) ? tile : null);
    },
    hover(px, py) {
      keyed = false;
      const tile = view.tileAt(px, py);
      hoverAt(height.has(key(tile.x, tile.y)) ? tile : null);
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
  // With the map focused, the arrows move the hover frame a tile at a time and Enter opens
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
  const land = (t: { x: number; y: number }) => height.has(key(t.x, t.y));
  // The frame shows for keyboard focus only: a tap or click also focuses the canvas.
  let keyed = false;
  let chosen: { x: number; y: number } | null = null;
  const showCursor = () => {
    const middle = view.tileAt(container.clientWidth / 2, container.clientHeight / 2);
    cursor = chosen ?? (land(middle) ? middle : { x: 0, y: 0 });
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
      const at = view.screenOf(cursor.x, cursor.y);
      const score = ([dx, dy]: readonly [number, number]) => {
        const p = view.screenOf(cursor.x + dx, cursor.y + dy);
        const [sx, sy] = [p.x - at.x, p.y - at.y];
        return (sx * arrow[0] + sy * arrow[1]) / (Math.hypot(sx, sy) || 1);
      };
      const [dx, dy] = NEIGHBOURS.filter(([dx, dy]) =>
        land({ x: cursor.x + dx, y: cursor.y + dy }),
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
    if (e.target !== document.body || e.metaKey || e.ctrlKey || e.altKey) return;
    const way = KEY_PAN[e.key];
    if (way) glide(way[0] * 120, way[1] * 120);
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
    const ways = [...SIDES.map(([dx, dy]) => [dx, dy]), [1, 1], [-1, 1], [1, -1], [-1, -1]];
    const way = ways.find(([dx, dy]) => terrainOf.get(key(x + dx!, y + dy!)) === 'water');
    return way ? Math.atan2(way[0]!, way[1]!) : 0;
  };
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
  const buildingGeometry = new Map<Placed['type'], BufferGeometry>();
  let buildingMeshes: InstancedMesh[] = [];
  let findMeshes: InstancedMesh[] = [];
  const findGeometry = new Map<keyof typeof models.findModels, BufferGeometry>();
  const dummy = new Object3D();

  function placeSun() {
    lightDirection(hour, sun.position).multiplyScalar(40).add(center);
    sun.target.position.copy(center);
  }

  return {
    screenOf: (x, y) => view.screenOf(x, y),
    keepInView,
    centerOn(tile, instant) {
      const { x, y } = view.screenOf(tile.x, tile.y);
      glide(x - container.clientWidth / 2, y - container.clientHeight / 2, instant);
    },
    setLand(tiles, frontier, season) {
      const old = new Set<{ dispose(): void }>();
      for (const mesh of landMeshes) {
        scene.remove(mesh);
        old.add(mesh.geometry).add(mesh.material as Material);
        mesh.dispose();
      }
      for (const thing of old) thing.dispose();
      const land = layout(seed, tiles, frontier, season);
      landMeshes = land.batches.map(instanced);
      scene.add(...landMeshes);

      center = land.center;
      shadowCam.left = shadowCam.bottom = -land.radius;
      shadowCam.right = shadowCam.top = land.radius;
      shadowCam.updateProjectionMatrix();
      placeSun();
      view.setBounds({
        minX: Math.min(...tiles.map((t) => t.x)),
        maxX: Math.max(...tiles.map((t) => t.x)),
        minY: Math.min(...tiles.map((t) => t.y)),
        maxY: Math.max(...tiles.map((t) => t.y)),
      });
      terrainOf = new Map(tiles.map((t) => [key(t.x, t.y), t.terrain]));
      height = new Map(tiles.map((t) => [key(t.x, t.y), t.terrain === 'water' ? WATER_DEPTH : 0]));
      for (const [x, y] of frontier) height.set(key(x, y), FRONTIER_DEPTH);
      requestRender();
    },
    setFinds(finds) {
      for (const mesh of findMeshes) {
        scene.remove(mesh);
        mesh.dispose();
      }
      const byKind = new Map<string, typeof finds>();
      for (const f of finds) byKind.set(f.kind, [...(byKind.get(f.kind) ?? []), f]);
      const spots: [number, number][] = [];
      findMeshes = [...byKind].map(([kind, list]) => {
        const type = kind as keyof typeof models.findModels;
        let geometry = findGeometry.get(type);
        if (!geometry) findGeometry.set(type, (geometry = models.findModels[type]()));
        const mesh = new InstancedMesh(geometry, buildingMaterial, list.length);
        // Trees and peaks fill a tile's middle, so a find there sits at the front corner.
        const aside = type === 'berries' || type === 'cairn' ? 0.26 : 0;
        // A searched site stays drawn, without the marker that asks to be searched.
        list.forEach((f) => f.searched || spots.push([f.x + aside, f.y + aside]));
        list.forEach((f, i) => {
          dummy.position.set(f.x + aside, 0, f.y + aside);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        });
        // Small props: a shadow barely shows and would cost a draw call per kind.
        mesh.receiveShadow = true;
        return mesh;
      });
      if (findMeshes.length) scene.add(...findMeshes);
      if (spots.length > marks.instanceMatrix.count) marks = grow(marks, spots.length * 2);
      spots.forEach(([x, z], i) => {
        dummy.position.set(x, 0, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        marks.setMatrixAt(i, dummy.matrix);
      });
      marks.count = spots.length;
      marks.instanceMatrix.needsUpdate = true;
      requestRender();
    },
    setShadows(on) {
      sun.castShadow = on;
      requestRender();
    },
    setBuildings(buildings, idle) {
      for (const mesh of buildingMeshes) {
        scene.remove(mesh);
        mesh.dispose();
      }
      const marked = buildings.filter((_, i) => idle[i]);
      markers.count = 0;
      markers.instanceMatrix.needsUpdate = true;
      if (marked.length > markers.instanceMatrix.count) markers = grow(markers, marked.length * 2);
      marked.forEach((b, i) => {
        dummy.position.set(b.x, 0.78, b.y);
        dummy.rotation.set(0, Math.PI / 4, 0);
        dummy.updateMatrix();
        markers.setMatrixAt(i, dummy.matrix);
      });
      markers.count = marked.length;
      // Helpers stand at the buildings they staff; the dock's spot turns with the dock.
      const spots = buildings.flatMap((b, i) => {
        const need = BUILDINGS[b.type].workers;
        if (!need || idle[i]) return [];
        const turn = b.type === 'dock' ? towardWater(b.x, b.y) : 0;
        const list = WORK_SPOTS[b.type] ?? [WORK_SPOT];
        return list.slice(0, need).map(([dx, h, dz]) => ({
          x: b.x + dx * Math.cos(turn) + dz * Math.sin(turn),
          y: h,
          z: b.y - dx * Math.sin(turn) + dz * Math.cos(turn),
        }));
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
      const lit = buildings.flatMap((b) => {
        const l = LIGHTS[b.type];
        return l ? [{ x: b.x + l[0], y: l[1] * tall(b), z: b.y + l[2] }] : [];
      });
      if (lit.length > pools.instanceMatrix.count) {
        pools = grow(pools, lit.length * 2);
        bulbs = grow(bulbs, lit.length * 2);
      }
      lit.forEach((p, i) => {
        dummy.rotation.set(0, 0, 0);
        dummy.position.set(p.x, 0.012, p.z);
        dummy.updateMatrix();
        pools.setMatrixAt(i, dummy.matrix);
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.copy(camera.rotation);
        dummy.updateMatrix();
        bulbs.setMatrixAt(i, dummy.matrix);
      });
      pools.count = bulbs.count = lit.length;
      pools.instanceMatrix.needsUpdate = bulbs.instanceMatrix.needsUpdate = true;
      const byType = new Map<Placed['type'], Placed[]>();
      for (const b of buildings) byType.set(b.type, [...(byType.get(b.type) ?? []), b]);
      buildingMeshes = [...byType].map(([type, list]) => {
        let geometry = buildingGeometry.get(type);
        if (!geometry) buildingGeometry.set(type, (geometry = models.buildingModels[type]()));
        const mesh = new InstancedMesh(geometry, buildingMaterial, list.length);
        list.forEach((b, i) => {
          dummy.position.set(b.x, 0, b.y);
          dummy.rotation.set(0, type === 'dock' ? towardWater(b.x, b.y) : 0, 0);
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
      if (tile)
        highlight.position.set(tile.x, (height.get(key(tile.x, tile.y)) ?? 0) + 0.01, tile.y);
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

/** Turns tiles into instance batches: one per terrain type and one per prop type. */
/** Marks the pixels a material draws as land, for the frontier panes to leave alone. */
function solid<M extends Material>(material: M): M {
  material.stencilWrite = true;
  material.stencilRef = 1;
  material.stencilZPass = ReplaceStencilOp;
  return material;
}

function layout(seed: number, tiles: Tile[], frontier: [number, number][], season: Season) {
  const C = SEASON_COLORS[season];
  const lipOf = { ...LIP, grass: C.grassLip, forest: C.grassLip, sand: C.sand, water: C.water };
  const smooth = solid(new MeshLambertMaterial({ vertexColors: true }));
  const faceted = solid(new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  const batch = (geometry: BufferGeometry, material = smooth, castShadow = false): Batch => ({
    geometry,
    material,
    matrices: [],
    colors: [],
    castShadow,
  });

  const top = models.top();
  const terrain: Record<Terrain, Batch> = {
    grass: batch(top),
    forest: batch(top),
    sand: batch(top),
    rock: batch(top),
    water: batch(top),
  };
  const lip = batch(models.lip());
  const cliff = batch(models.cliff());
  const under = batch(models.underside());
  const trunks = batch(models.trunk(), smooth, true);
  const round = batch(models.crown(), smooth, true);
  const pines = batch(models.pineCrown(), smooth, true);
  const peaks = batch(models.peak(), faceted, true);
  const stones = batch(models.rocks(), faceted, true);
  const glints = batch(models.glint());
  const falls = batch(models.waterfall());
  // Frontier tiles: a faint mist with a fine outline, so they read as tappable but unknown.
  // The outline is tinted blue-grey: plain white vanished against the pale day sky. The mist
  // draws only where no land was drawn, so a tile in front of the island never veils its
  // cliffs; the outline still shows there, so those tiles can be found.
  const ghost = (opacity: number, color = '#ffffff', overLand = true) =>
    new MeshLambertMaterial({
      vertexColors: true,
      transparent: true,
      opacity,
      depthWrite: false,
      color,
      stencilWrite: !overLand,
      stencilRef: 1,
      stencilFunc: NotEqualStencilFunc,
    });
  const unknown = batch(top, ghost(0.3, '#ffffff', false));
  const unknownEdge = batch(models.frame(0.03, 0.02), ghost(0.85, P.frontier));

  const dummy = new Object3D();
  const put = (b: Batch, x: number, y: number, z: number, rot = 0, s = 1, sy = s) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(s, sy, s);
    dummy.updateMatrix();
    b.matrices.push(dummy.matrix.clone());
  };

  for (const [x, y] of frontier) {
    put(unknown, x, FRONTIER_DEPTH, y);
    put(unknownEdge, x, FRONTIER_DEPTH + 0.002, y);
  }
  const at = new Map(tiles.map((t) => [`${t.x},${t.y}`, t.terrain]));
  const center = new Vector3();
  const plain = new Color(1, 1, 1);

  for (const { x, y, terrain: kind } of tiles) {
    const r = (n: number) => hash2(seed + n, x, y);
    center.x += x / tiles.length;
    center.z += y / tiles.length;

    const tile = terrain[kind];
    put(tile, x, kind === 'water' ? WATER_DEPTH : 0, y);
    const v = r(0);
    const grassShade = v < 0.6 ? C.grass[0] : v < 0.8 ? C.grass[1] : C.grass[2];
    const color = {
      grass: grassShade,
      forest: C.grass[1],
      sand: C.sand,
      rock: P.rock,
      water: C.water,
    };
    tile.colors.push(new Color(color[kind]));

    // Walls only where a side shows: the slab border, and banks down to sunken water.
    let edge = false;
    for (const [dx, dy, rot] of SIDES) {
      const next = at.get(`${x + dx},${y + dy}`);
      if (!next) {
        edge = true;
        // Water's lip starts at its surface; the cliff below starts at the same depth for all.
        if (kind === 'water') {
          put(lip, x, WATER_DEPTH, y, rot, 1, 0.5);
          put(falls, x, WATER_DEPTH, y, rot);
        } else put(lip, x, 0, y, rot);
        lip.colors.push(new Color(lipOf[kind]));
        put(cliff, x, 0, y, rot);
      } else if (next === 'water' && kind !== 'water') {
        put(lip, x, 0, y, rot, 1, -WATER_DEPTH / 0.12);
        lip.colors.push(new Color(lipOf[kind]));
      }
    }
    if (edge) put(under, x, -0.98, y, 0, 1, 0.35 + 0.75 * r(1));

    if (kind === 'forest') {
      const spots = [
        [-0.22, -0.2],
        [0.22, -0.08],
        [-0.04, 0.24],
      ] as const;
      spots.forEach(([dx, dz], i) => {
        if (i === 2 && r(2) < 0.35) return;
        const jx = dx + (r(3 + i) - 0.5) * 0.12;
        const jz = dz + (r(6 + i) - 0.5) * 0.12;
        const s = 0.85 + 0.3 * r(9 + i);
        const pine = r(12 + i) < 0.45;
        put(trunks, x + jx, 0, y + jz, 0, s * (pine ? 0.8 : 1));
        put(pine ? pines : round, x + jx, 0, y + jz, r(15 + i) * 6.28, s);
        const hue = pine ? C.pine : C.crowns[Math.floor(r(18 + i) * C.crowns.length)]!;
        (pine ? pines : round).colors.push(new Color(hue).multiplyScalar(0.94 + 0.12 * r(21 + i)));
      });
    } else if (kind === 'rock') {
      put(r(2) < 0.45 ? peaks : stones, x, 0, y, r(3) * 6.28, 0.9 + 0.2 * r(4));
    } else if (kind === 'water' && r(2) < 0.7) {
      put(glints, x + (r(3) - 0.5) * 0.5, -0.055, y + (r(4) - 0.5) * 0.5, 0.3, 0.8 + 0.4 * r(5));
    }
  }

  const all = [
    ...Object.values(terrain),
    unknown,
    unknownEdge,
    lip,
    cliff,
    under,
    trunks,
    round,
    pines,
    peaks,
    stones,
    glints,
    falls,
  ];
  // Every batch gets instance colours so all share one material setup; props stay as painted.
  for (const b of all) while (b.colors.length < b.matrices.length) b.colors.push(plain);
  const radius = Math.max(...tiles.map((t) => Math.hypot(t.x - center.x, t.y - center.z))) + 1.5;
  return { batches: all.filter((b) => b.matrices.length > 0), center, radius };
}

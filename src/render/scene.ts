import {
  type BufferGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  type Material,
  Matrix4,
  MeshLambertMaterial,
  Object3D,
  OrthographicCamera,
  PCFSoftShadowMap,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { hash2 } from '../sim/hash';
import type { Terrain, Tile } from '../sim/world';
import { lightDirection, lightingAt } from './lighting';
import * as models from './models';
import { PALETTE as P } from './palette';

const YAW = Math.PI / 4;
const PITCH = (35 * Math.PI) / 180;
const VIEW_DIR = new Vector3(
  Math.sin(YAW) * Math.cos(PITCH),
  Math.sin(PITCH),
  Math.cos(YAW) * Math.cos(PITCH),
);
// shortcut: fixed seed for visual variation until the world has its own seed (M1).
const SEED = 1;
/** Empty space kept around the slab when framing it. */
const MARGIN = 1.12;
const WATER_DEPTH = -0.06;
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
  setHour(hour: number): void;
}

/** Draws a set of tiles into `container`, redrawing only when something changes. */
export function createScene(container: HTMLElement, tiles: Tile[]): WorldView {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  container.append(renderer.domElement);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  camera.position.copy(VIEW_DIR).multiplyScalar(60);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  const hemi = new HemisphereLight();
  const sun = new DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(hemi, sun, sun.target);

  const { batches, center, radius } = layout(tiles);
  for (const b of batches) scene.add(instanced(b));

  sun.target.position.copy(center);
  const shadowCam = sun.shadow.camera;
  shadowCam.left = shadowCam.bottom = -radius;
  shadowCam.right = shadowCam.top = radius;
  shadowCam.near = 0.5;
  shadowCam.far = 80;
  shadowCam.updateProjectionMatrix();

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
    });
  }

  const corners = tiles.flatMap(({ x, y }) =>
    [-0.5, 0.5].flatMap((dx) =>
      [-0.5, 0.5].flatMap((dz) => [0.9, -2].map((h) => new Vector3(x + dx, h, y + dz))),
    ),
  );
  function fit() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    const min = new Vector3(Infinity, Infinity, 0);
    const max = new Vector3(-Infinity, -Infinity, 0);
    const p = new Vector3();
    for (const c of corners) {
      p.copy(c).applyMatrix4(camera.matrixWorldInverse);
      min.min(p);
      max.max(p);
    }
    const aspect = w / h;
    const half = Math.max((max.y - min.y) / 2, (max.x - min.x) / 2 / aspect) * MARGIN;
    const cx = (min.x + max.x) / 2;
    const cy = (min.y + max.y) / 2;
    camera.left = cx - half * aspect;
    camera.right = cx + half * aspect;
    camera.top = cy + half;
    camera.bottom = cy - half;
    camera.updateProjectionMatrix();
    requestRender();
  }
  new ResizeObserver(fit).observe(container);
  fit();

  return {
    setHour(hour) {
      const l = lightingAt(hour);
      sun.color.copy(l.sun);
      sun.intensity = l.sunIntensity;
      lightDirection(hour, sun.position).multiplyScalar(30).add(center);
      hemi.color.copy(l.hemiSky);
      hemi.groundColor.copy(l.hemiGround);
      hemi.intensity = l.hemiIntensity;
      container.style.background = `linear-gradient(#${l.skyTop.getHexString()}, #${l.skyBottom.getHexString()})`;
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
function layout(tiles: Tile[]) {
  const smooth = new MeshLambertMaterial({ vertexColors: true });
  const faceted = new MeshLambertMaterial({ vertexColors: true, flatShading: true });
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
  const round = batch(models.roundTree(), smooth, true);
  const pines = batch(models.pine(), smooth, true);
  const peaks = batch(models.peak(), faceted, true);
  const stones = batch(models.rocks(), faceted, true);
  const glints = batch(models.glint());

  const dummy = new Object3D();
  const put = (b: Batch, x: number, y: number, z: number, rot = 0, s = 1, sy = s) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(s, sy, s);
    dummy.updateMatrix();
    b.matrices.push(dummy.matrix.clone());
  };

  const at = new Map(tiles.map((t) => [`${t.x},${t.y}`, t.terrain]));
  const center = new Vector3();
  const plain = new Color(1, 1, 1);

  for (const { x, y, terrain: kind } of tiles) {
    const r = (n: number) => hash2(SEED + n, x, y);
    center.x += x / tiles.length;
    center.z += y / tiles.length;

    const tile = terrain[kind];
    put(tile, x, kind === 'water' ? WATER_DEPTH : 0, y);
    const v = r(0);
    const grassShade = v < 0.6 ? P.grass[0] : v < 0.8 ? P.grass[1] : P.grass[2];
    const color = {
      grass: grassShade,
      forest: P.grass[1],
      sand: P.sand,
      rock: P.rock,
      water: P.water,
    };
    tile.colors.push(new Color(color[kind]));

    // Walls only where a side shows: the slab border, and banks down to sunken water.
    let edge = false;
    for (const [dx, dy, rot] of SIDES) {
      const next = at.get(`${x + dx},${y + dy}`);
      if (!next) {
        edge = true;
        put(lip, x, 0, y, rot);
        lip.colors.push(new Color(LIP[kind]));
        put(cliff, x, 0, y, rot);
      } else if (next === 'water' && kind !== 'water') {
        put(lip, x, 0, y, rot, 1, -WATER_DEPTH / 0.12);
        lip.colors.push(new Color(LIP[kind]));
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
        put(r(12 + i) < 0.45 ? pines : round, x + jx, 0, y + jz, r(15 + i) * 6.28, s);
      });
    } else if (kind === 'rock') {
      put(r(2) < 0.45 ? peaks : stones, x, 0, y, r(3) * 6.28, 0.9 + 0.2 * r(4));
    } else if (kind === 'water' && r(2) < 0.7) {
      put(glints, x + (r(3) - 0.5) * 0.5, -0.055, y + (r(4) - 0.5) * 0.5, 0.3, 0.8 + 0.4 * r(5));
    }
  }

  const all = [...Object.values(terrain), lip, cliff, under, round, pines, peaks, stones, glints];
  // Every batch gets instance colours so all share one material setup; props stay as painted.
  for (const b of all) while (b.colors.length < b.matrices.length) b.colors.push(plain);
  const radius = Math.max(...tiles.map((t) => Math.hypot(t.x - center.x, t.y - center.z))) + 1.5;
  return { batches: all.filter((b) => b.matrices.length > 0), center, radius };
}

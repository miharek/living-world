export type Terrain = 'water' | 'sand' | 'grass' | 'forest' | 'rock';

export interface Tile {
  x: number;
  y: number;
  terrain: Terrain;
}

const KEY: Record<string, Terrain> = { W: 'water', S: 'sand', G: 'grass', F: 'forest', R: 'rock' };

// shortcut: a hand-drawn slab for M0; M1 replaces it with seeded generation and revealed land.
const SLAB = [
  '..FFGGR..',
  '.FFFGGRR.',
  'FFFGGGGRR',
  'FFGGSSGGR',
  'GGGSWWSGG',
  'GGGSWWWSG',
  '.GGGSSSG.',
  '..GGGGG..',
];

/** The fixed M0 slab, centred on (0, 0). */
export function fixedSlab(): Tile[] {
  const tiles: Tile[] = [];
  SLAB.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      const terrain = KEY[ch];
      if (terrain) tiles.push({ x: c - 4, y: r - 4, terrain });
    }),
  );
  return tiles;
}

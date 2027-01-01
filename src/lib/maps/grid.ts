import type { MapGrid } from '@/lib/campaign/types';

export type ImageAspectRatio = '1:1' | '4:3' | '3:4' | '3:2' | '2:3' | '16:9' | '9:16';
export type ImageSizeOrientation = 'square' | 'landscape' | 'portrait';
export type PrintOrientationPreference = 'auto' | 'landscape' | 'portrait';
export type TileablePaperSize = 'a4' | 'letter';

export interface BattlemapSizePreset {
  id: string;
  label: string;
  columns: number;
  rows: number;
  hint: string;
}

export const BATTLEMAP_SIZE_PRESETS: BattlemapSizePreset[] = [
  {
    id: 'compact',
    label: 'Compacte kamer',
    columns: 8,
    rows: 6,
    hint: '20 × 15 cm · 1× A4 liggend',
  },
  {
    id: 'standard',
    label: 'Standaard kamer (Aanbevolen)',
    columns: 10,
    rows: 7,
    hint: '25 × 17,5 cm · 1× A4 liggend (1:1)',
  },
  {
    id: 'square',
    label: 'Vierkante kamer',
    columns: 7,
    rows: 7,
    hint: '17,5 × 17,5 cm · 1× A4 (1:1)',
  },
  {
    id: 'large',
    label: 'Grote kamer / Baas',
    columns: 14,
    rows: 10,
    hint: '35 × 25 cm · 2× A4 tegelprint',
  },
  {
    id: 'hall',
    label: 'Grote kerkerzaal',
    columns: 20,
    rows: 14,
    hint: '50 × 35 cm · 2×2 A4 tegelprint',
  },
];

export interface BattlemapEnvironment {
  id: string;
  label: string;
  promptHint: string;
}

export const BATTLEMAP_ENVIRONMENTS: BattlemapEnvironment[] = [
  {
    id: 'tavern-cellar',
    label: 'Herbergkelder',
    promptHint:
      'stone tavern cellar floor with wooden floorboards, wine barrels, crates, stone walls, and cellar stairs',
  },
  {
    id: 'dungeon-room',
    label: 'Stenen kerkerkamer',
    promptHint:
      'ancient dungeon stone flagstone room with thick stone walls, heavy wooden doors, torches, and pillars',
  },
  {
    id: 'castle-hall',
    label: 'Kasteelzaal / Bibliotheek',
    promptHint:
      'castle chamber with tiled stone floor, rugs, bookshelves, wooden tables, and arched doorways',
  },
  {
    id: 'forest-clearing',
    label: 'Bosopen plek',
    promptHint:
      'grassy forest clearing surrounded by tree canopy edges, dirt paths, mossy boulders, bushes, and fallen logs',
  },
  {
    id: 'cave-mine',
    label: 'Grot / Mijn',
    promptHint:
      'underground cavern with rocky cave walls, packed dirt floor, stalagmites, glowing mushrooms, and wooden mine planks',
  },
  {
    id: 'bridge-river',
    label: 'Rivier & Brug',
    promptHint:
      'stream or river crossing with a wide stone or wooden bridge, grassy banks, reeds, and boulders',
  },
  {
    id: 'village-square',
    label: 'Dorpsplein / Markt',
    promptHint:
      'cobblestone village courtyard with market stalls, wooden carts, barrels, and a central stone well',
  },
  {
    id: 'custom',
    label: 'Eigen omgeving',
    promptHint: '',
  },
];

export const BATTLEMAP_FEATURE_CHIPS: string[] = [
  'Vaten & kratten (dekking +1)',
  'Houten tafels & stoelen',
  'Stenen pilaren',
  'Gesloten deuren',
  'Waterplas / modder (obstakel)',
  'Geheime deur of luik',
  'Schatkist / altaar',
  'Brug of kloof',
];

export function getEnvironmentPromptHint(environmentId: string): string {
  const match = BATTLEMAP_ENVIRONMENTS.find((env) => env.id === environmentId);
  return match?.promptHint ?? '';
}

export function columnIndexToLabel(col: number): string {
  let n = Math.max(0, Math.floor(col));
  let label = '';
  while (true) {
    label = String.fromCharCode(65 + (n % 26)) + label;
    if (n < 26) break;
    n = Math.floor(n / 26) - 1;
  }
  return label;
}

export function formatCellCoord(col: number, row: number): string {
  return `${columnIndexToLabel(col)}${Math.max(0, Math.floor(row)) + 1}`;
}

export function percentToCell(
  xPercent: number,
  yPercent: number,
  columns: number,
  rows: number
): { col: number; row: number; coord: string } {
  const safeCols = Math.max(1, Math.round(columns));
  const safeRows = Math.max(1, Math.round(rows));
  const col = Math.min(
    safeCols - 1,
    Math.max(0, Math.floor((xPercent / 100) * safeCols))
  );
  const row = Math.min(
    safeRows - 1,
    Math.max(0, Math.floor((yPercent / 100) * safeRows))
  );
  return { col, row, coord: formatCellCoord(col, row) };
}

export function cellCenterToPercent(
  col: number,
  row: number,
  columns: number,
  rows: number
): { xPercent: number; yPercent: number } {
  const safeCols = Math.max(1, Math.round(columns));
  const safeRows = Math.max(1, Math.round(rows));
  const clampedCol = Math.min(safeCols - 1, Math.max(0, Math.floor(col)));
  const clampedRow = Math.min(safeRows - 1, Math.max(0, Math.floor(row)));
  return {
    xPercent: Math.round(((clampedCol + 0.5) / safeCols) * 1000) / 10,
    yPercent: Math.round(((clampedRow + 0.5) / safeRows) * 1000) / 10,
  };
}

/**
 * Hero Kids diagonal movement & attacks count as 1 square per step (Chebyshev distance).
 */
export function heroKidsDistance(
  a: { col: number; row: number },
  b: { col: number; row: number }
): number {
  return Math.max(Math.abs(a.col - b.col), Math.abs(a.row - b.row));
}

const ASPECT_RATIO_CANDIDATES: Array<{
  ratio: ImageAspectRatio;
  value: number;
  size: ImageSizeOrientation;
}> = [
  { ratio: '1:1', value: 1, size: 'square' },
  { ratio: '4:3', value: 4 / 3, size: 'landscape' },
  { ratio: '3:4', value: 3 / 4, size: 'portrait' },
  { ratio: '3:2', value: 3 / 2, size: 'landscape' },
  { ratio: '2:3', value: 2 / 3, size: 'portrait' },
  { ratio: '16:9', value: 16 / 9, size: 'landscape' },
  { ratio: '9:16', value: 9 / 16, size: 'portrait' },
];

export function chooseImageAspectRatio(
  columns: number,
  rows: number
): { size: ImageSizeOrientation; aspectRatio: ImageAspectRatio } {
  const safeCols = Math.max(1, columns);
  const safeRows = Math.max(1, rows);
  const target = safeCols / safeRows;

  let best = ASPECT_RATIO_CANDIDATES[0];
  let bestDiff = Math.abs(Math.log(target / best.value));

  for (const candidate of ASPECT_RATIO_CANDIDATES.slice(1)) {
    const diff = Math.abs(Math.log(target / candidate.value));
    if (diff < bestDiff) {
      best = candidate;
      bestDiff = diff;
    }
  }

  return { size: best.size, aspectRatio: best.ratio };
}

const PAPER_DIMENSIONS_MM: Record<
  TileablePaperSize,
  { widthMm: number; heightMm: number; marginMm: number }
> = {
  a4: { widthMm: 210, heightMm: 297, marginMm: 9 },
  letter: { widthMm: 215.9, heightMm: 279.4, marginMm: 9 },
};

const HEADER_RESERVE_MM = 10;
const WIDTH_SAFETY_MM = 4;

export interface PrintTileNeighbors {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface PrintTile {
  index: number; // 0-based
  tileCol: number;
  tileRow: number;
  startCol: number;
  endCol: number; // inclusive
  startRow: number;
  endRow: number; // inclusive
  colsCount: number;
  rowsCount: number;
  widthMm: number;
  heightMm: number;
  offsetLeftMm: number;
  offsetTopMm: number;
  rangeLabel: string;
  neighbors: PrintTileNeighbors;
}

export interface PrintTilePlan {
  orientation: 'landscape' | 'portrait';
  tileCols: number;
  tileRows: number;
  totalPages: number;
  totalWidthMm: number;
  totalHeightMm: number;
  cellsPerPageX: number;
  cellsPerPageY: number;
  tiles: PrintTile[];
}

function computeOrientationCapacity(
  paper: TileablePaperSize,
  orientation: 'landscape' | 'portrait',
  cellSizeMm: number
) {
  const dims = PAPER_DIMENSIONS_MM[paper];
  const pageWidthMm = orientation === 'landscape' ? dims.heightMm : dims.widthMm;
  const pageHeightMm = orientation === 'landscape' ? dims.widthMm : dims.heightMm;
  const usableWidthMm = pageWidthMm - dims.marginMm * 2 - WIDTH_SAFETY_MM;
  const usableHeightMm = pageHeightMm - dims.marginMm * 2 - HEADER_RESERVE_MM;

  const cellsPerPageX = Math.max(1, Math.floor(usableWidthMm / cellSizeMm));
  const cellsPerPageY = Math.max(1, Math.floor(usableHeightMm / cellSizeMm));
  return { cellsPerPageX, cellsPerPageY };
}

export function computePrintTiles(
  grid: Pick<MapGrid, 'columns' | 'rows' | 'cellSizeMm'>,
  paper: TileablePaperSize,
  orientationPreference: PrintOrientationPreference = 'auto'
): PrintTilePlan {
  const columns = Math.max(1, Math.round(grid.columns));
  const rows = Math.max(1, Math.round(grid.rows));
  const cellSizeMm = Math.max(10, Number(grid.cellSizeMm) || 25);

  let orientation: 'landscape' | 'portrait';
  if (orientationPreference === 'landscape' || orientationPreference === 'portrait') {
    orientation = orientationPreference;
  } else {
    const landCap = computeOrientationCapacity(paper, 'landscape', cellSizeMm);
    const portCap = computeOrientationCapacity(paper, 'portrait', cellSizeMm);
    const landPages =
      Math.ceil(columns / landCap.cellsPerPageX) *
      Math.ceil(rows / landCap.cellsPerPageY);
    const portPages =
      Math.ceil(columns / portCap.cellsPerPageX) *
      Math.ceil(rows / portCap.cellsPerPageY);
    if (landPages < portPages) {
      orientation = 'landscape';
    } else if (portPages < landPages) {
      orientation = 'portrait';
    } else {
      orientation = columns >= rows ? 'landscape' : 'portrait';
    }
  }

  const { cellsPerPageX, cellsPerPageY } = computeOrientationCapacity(
    paper,
    orientation,
    cellSizeMm
  );

  const tileCols = Math.ceil(columns / cellsPerPageX);
  const tileRows = Math.ceil(rows / cellsPerPageY);
  const totalPages = tileCols * tileRows;

  // Distribute cells as evenly as possible? No: fill up to cellsPerPageX except the last tile
  // so every tile aligns cleanly with grid boundaries.
  const tiles: PrintTile[] = [];
  for (let tr = 0; tr < tileRows; tr++) {
    const startRow = tr * cellsPerPageY;
    const endRow = Math.min(rows - 1, startRow + cellsPerPageY - 1);
    const rowsCount = endRow - startRow + 1;

    for (let tc = 0; tc < tileCols; tc++) {
      const startCol = tc * cellsPerPageX;
      const endCol = Math.min(columns - 1, startCol + cellsPerPageX - 1);
      const colsCount = endCol - startCol + 1;
      const index = tr * tileCols + tc;

      const neighbors: PrintTileNeighbors = {};
      if (tr > 0) neighbors.top = (tr - 1) * tileCols + tc + 1;
      if (tc < tileCols - 1) neighbors.right = tr * tileCols + (tc + 1) + 1;
      if (tr < tileRows - 1) neighbors.bottom = (tr + 1) * tileCols + tc + 1;
      if (tc > 0) neighbors.left = tr * tileCols + (tc - 1) + 1;

      const startCoord = formatCellCoord(startCol, startRow);
      const endCoord = formatCellCoord(endCol, endRow);

      tiles.push({
        index,
        tileCol: tc,
        tileRow: tr,
        startCol,
        endCol,
        startRow,
        endRow,
        colsCount,
        rowsCount,
        widthMm: colsCount * cellSizeMm,
        heightMm: rowsCount * cellSizeMm,
        offsetLeftMm: startCol * cellSizeMm,
        offsetTopMm: startRow * cellSizeMm,
        rangeLabel: `${startCoord}–${endCoord}`,
        neighbors,
      });
    }
  }

  return {
    orientation,
    tileCols,
    tileRows,
    totalPages,
    totalWidthMm: columns * cellSizeMm,
    totalHeightMm: rows * cellSizeMm,
    cellsPerPageX,
    cellsPerPageY,
    tiles,
  };
}

export function formatCm(mm: number): string {
  const cm = mm / 10;
  return Number.isInteger(cm) ? String(cm) : cm.toFixed(1).replace('.', ',');
}

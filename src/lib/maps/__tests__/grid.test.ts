import { describe, expect, it } from 'vitest';
import {
  cellCenterToPercent,
  chooseImageAspectRatio,
  columnIndexToLabel,
  computePrintTiles,
  formatCellCoord,
  heroKidsDistance,
  percentToCell,
} from '../grid';

describe('battlemap grid helpers', () => {
  it('formats spreadsheet-style column labels and cell coordinates', () => {
    expect(columnIndexToLabel(0)).toBe('A');
    expect(columnIndexToLabel(9)).toBe('J');
    expect(columnIndexToLabel(25)).toBe('Z');
    expect(columnIndexToLabel(26)).toBe('AA');
    expect(columnIndexToLabel(27)).toBe('AB');
    expect(formatCellCoord(2, 3)).toBe('C4');
  });

  it('round-trips percent coordinates to cell centers accurately', () => {
    const center = cellCenterToPercent(2, 3, 10, 7);
    expect(center).toEqual({ xPercent: 25, yPercent: 50 });
    const back = percentToCell(center.xPercent, center.yPercent, 10, 7);
    expect(back).toEqual({ col: 2, row: 3, coord: 'C4' });
  });

  it('computes Hero Kids Chebyshev distance (diagonal = 1 square)', () => {
    expect(heroKidsDistance({ col: 2, row: 2 }, { col: 2, row: 2 })).toBe(0);
    expect(heroKidsDistance({ col: 2, row: 2 }, { col: 3, row: 3 })).toBe(1);
    expect(heroKidsDistance({ col: 0, row: 0 }, { col: 4, row: 3 })).toBe(4);
    expect(heroKidsDistance({ col: 0, row: 0 }, { col: 6, row: 6 })).toBe(6);
  });

  it('chooses the closest image aspect ratio for grid dimensions', () => {
    expect(chooseImageAspectRatio(10, 7)).toEqual({
      size: 'landscape',
      aspectRatio: '3:2',
    });
    expect(chooseImageAspectRatio(7, 7)).toEqual({
      size: 'square',
      aspectRatio: '1:1',
    });
    expect(chooseImageAspectRatio(7, 10)).toEqual({
      size: 'portrait',
      aspectRatio: '2:3',
    });
    expect(chooseImageAspectRatio(16, 9)).toEqual({
      size: 'landscape',
      aspectRatio: '16:9',
    });
  });
});

describe('computePrintTiles', () => {
  it('fits a standard 10x7 battlemap on 1 A4 landscape page at 25mm', () => {
    const plan = computePrintTiles({ columns: 10, rows: 7, cellSizeMm: 25 }, 'a4', 'auto');
    expect(plan.orientation).toBe('landscape');
    expect(plan.totalPages).toBe(1);
    expect(plan.totalWidthMm).toBe(250);
    expect(plan.totalHeightMm).toBe(175);
    expect(plan.tiles[0].rangeLabel).toBe('A1–J7');
    expect(plan.tiles[0].neighbors).toEqual({});
  });

  it('fits a 7x7 square battlemap on 1 A4 page at 25mm', () => {
    const plan = computePrintTiles({ columns: 7, rows: 7, cellSizeMm: 25 }, 'a4', 'auto');
    expect(plan.totalPages).toBe(1);
    expect(plan.tiles[0].rangeLabel).toBe('A1–G7');
  });

  it('tiles a 14x10 battlemap across 2 A4 portrait pages cleanly on cell boundaries', () => {
    const plan = computePrintTiles({ columns: 14, rows: 10, cellSizeMm: 25 }, 'a4', 'auto');
    expect(plan.orientation).toBe('portrait');
    expect(plan.tileCols).toBe(2);
    expect(plan.tileRows).toBe(1);
    expect(plan.totalPages).toBe(2);
    expect(plan.tiles[0]).toMatchObject({
      startCol: 0,
      endCol: 6,
      startRow: 0,
      endRow: 9,
      widthMm: 175,
      heightMm: 250,
      offsetLeftMm: 0,
      rangeLabel: 'A1–G10',
      neighbors: { right: 2 },
    });
    expect(plan.tiles[1]).toMatchObject({
      startCol: 7,
      endCol: 13,
      startRow: 0,
      endRow: 9,
      widthMm: 175,
      heightMm: 250,
      offsetLeftMm: 175,
      rangeLabel: 'H1–N10',
      neighbors: { left: 1 },
    });
  });

  it('tiles a 20x14 battlemap across 2x2 A4 landscape pages with zero gaps or overlaps', () => {
    const plan = computePrintTiles({ columns: 20, rows: 14, cellSizeMm: 25 }, 'a4', 'auto');
    expect(plan.orientation).toBe('landscape');
    expect(plan.tileCols).toBe(2);
    expect(plan.tileRows).toBe(2);
    expect(plan.totalPages).toBe(4);
    expect(plan.tiles.map((t) => t.rangeLabel)).toEqual([
      'A1–K7',
      'L1–T7',
      'A8–K14',
      'L8–T14',
    ]);
    expect(plan.tiles[0].neighbors).toEqual({ right: 2, bottom: 3 });
    expect(plan.tiles[3].neighbors).toEqual({ top: 2, left: 3 });
  });

  it('fits a 10x7 battlemap on 1 Letter landscape page at 25mm', () => {
    const plan = computePrintTiles({ columns: 10, rows: 7, cellSizeMm: 25 }, 'letter', 'auto');
    expect(plan.orientation).toBe('landscape');
    expect(plan.totalPages).toBe(1);
    expect(plan.tiles[0].rangeLabel).toBe('A1–J7');
  });
});

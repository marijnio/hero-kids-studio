'use client';

import React from 'react';
import type { MapGrid } from '@/lib/campaign/types';
import {
  columnIndexToLabel,
  formatCellCoord,
  heroKidsDistance,
} from '@/lib/maps/grid';

export interface GridTileRange {
  startCol: number;
  endCol: number; // inclusive
  startRow: number;
  endRow: number; // inclusive
}

interface BattlemapGridOverlayProps {
  grid: MapGrid;
  tileRange?: GridTileRange;
  printBw?: boolean;
  rangeOrigin?: { col: number; row: number } | null;
  className?: string;
}

const CELL = 100;

export function BattlemapGridOverlay({
  grid,
  tileRange,
  printBw = false,
  rangeOrigin = null,
  className = '',
}: BattlemapGridOverlayProps) {
  const startCol = tileRange?.startCol ?? 0;
  const endCol = tileRange?.endCol ?? Math.max(0, grid.columns - 1);
  const startRow = tileRange?.startRow ?? 0;
  const endRow = tileRange?.endRow ?? Math.max(0, grid.rows - 1);

  const colsCount = Math.max(1, endCol - startCol + 1);
  const rowsCount = Math.max(1, endRow - startRow + 1);
  const viewW = colsCount * CELL;
  const viewH = rowsCount * CELL;

  const strokeColor = printBw ? '#111111' : grid.color || '#1e242b';
  const strokeOpacity = printBw
    ? Math.max(0.55, grid.opacity)
    : Math.min(1, Math.max(0.05, grid.opacity));
  const strokeWidth = printBw ? 1.35 : 1.1;

  const rangeCells: Array<{
    key: string;
    x: number;
    y: number;
    fill: string;
    stroke: string;
  }> = [];

  if (rangeOrigin) {
    for (let r = 0; r < rowsCount; r++) {
      const globalRow = startRow + r;
      for (let c = 0; c < colsCount; c++) {
        const globalCol = startCol + c;
        const dist = heroKidsDistance(rangeOrigin, { col: globalCol, row: globalRow });
        if (dist === 0) {
          rangeCells.push({
            key: `${globalCol}-${globalRow}`,
            x: c * CELL,
            y: r * CELL,
            fill: 'rgba(180, 60, 60, 0.34)',
            stroke: 'rgba(180, 60, 60, 0.8)',
          });
        } else if (dist === 1) {
          rangeCells.push({
            key: `${globalCol}-${globalRow}`,
            x: c * CELL,
            y: r * CELL,
            fill: 'rgba(184, 107, 31, 0.28)',
            stroke: 'rgba(184, 107, 31, 0.45)',
          });
        } else if (dist <= 4) {
          rangeCells.push({
            key: `${globalCol}-${globalRow}`,
            x: c * CELL,
            y: r * CELL,
            fill: 'rgba(38, 115, 84, 0.2)',
            stroke: 'rgba(38, 115, 84, 0.32)',
          });
        } else if (dist <= 6) {
          rangeCells.push({
            key: `${globalCol}-${globalRow}`,
            x: c * CELL,
            y: r * CELL,
            fill: 'rgba(59, 89, 128, 0.16)',
            stroke: 'rgba(59, 89, 128, 0.25)',
          });
        }
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      {/* Hero Kids interactive range highlight (screen only, skipped in print) */}
      {rangeCells.length > 0 && (
        <g className="no-print print:hidden">
          {rangeCells.map((cell) => (
            <rect
              key={cell.key}
              x={cell.x + 2}
              y={cell.y + 2}
              width={CELL - 4}
              height={CELL - 4}
              rx={6}
              fill={cell.fill}
              stroke={cell.stroke}
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      )}

      {/* Grid lines */}
      <g
        stroke={strokeColor}
        strokeOpacity={strokeOpacity}
        strokeWidth={strokeWidth}
        strokeLinecap="square"
      >
        {grid.style === 'corners' ? (
          <>
            {/* Light outer border */}
            <rect
              x={0}
              y={0}
              width={viewW}
              height={viewH}
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
            {/* Interior + crosshairs */}
            {Array.from({ length: rowsCount - 1 }, (_, ri) => {
              const y = (ri + 1) * CELL;
              return Array.from({ length: colsCount - 1 }, (_, ci) => {
                const x = (ci + 1) * CELL;
                const arm = 12;
                return (
                  <path
                    key={`ch-${ri}-${ci}`}
                    d={`M ${x - arm} ${y} H ${x + arm} M ${x} ${y - arm} V ${y + arm}`}
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              });
            })}
            {/* Edge ticks */}
            {Array.from({ length: colsCount - 1 }, (_, ci) => {
              const x = (ci + 1) * CELL;
              return (
                <path
                  key={`tx-${ci}`}
                  d={`M ${x} 0 V 10 M ${x} ${viewH - 10} V ${viewH}`}
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
            {Array.from({ length: rowsCount - 1 }, (_, ri) => {
              const y = (ri + 1) * CELL;
              return (
                <path
                  key={`ty-${ri}`}
                  d={`M 0 ${y} H 10 M ${viewW - 10} ${y} H ${viewW}`}
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </>
        ) : (
          <>
            {Array.from({ length: colsCount + 1 }, (_, ci) => {
              const x = ci * CELL;
              return (
                <line
                  key={`v-${ci}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={viewH}
                  strokeDasharray={grid.style === 'dashed' ? '4 4' : undefined}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
            {Array.from({ length: rowsCount + 1 }, (_, ri) => {
              const y = ri * CELL;
              return (
                <line
                  key={`h-${ri}`}
                  x1={0}
                  y1={y}
                  x2={viewW}
                  y2={y}
                  strokeDasharray={grid.style === 'dashed' ? '4 4' : undefined}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </>
        )}
      </g>

      {/* Optional edge coordinates */}
      {grid.showCoordinates && (
        <g
          fontFamily="var(--font-jetbrains-mono), ui-monospace, monospace"
          fontWeight="700"
          fontSize="18"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {Array.from({ length: colsCount }, (_, ci) => {
            if (ci === 0) return null;
            const label = columnIndexToLabel(startCol + ci);
            const cx = ci * CELL + CELL / 2;
            const cy = 17;
            return (
              <g key={`cl-${ci}`}>
                <rect
                  x={cx - 14}
                  y={cy - 11}
                  width={28}
                  height={22}
                  rx={5}
                  fill={printBw ? '#ffffff' : 'rgba(255,253,248,0.82)'}
                  stroke={printBw ? '#111111' : 'rgba(30,36,43,0.18)'}
                  strokeWidth={printBw ? 1 : 0.75}
                  vectorEffect="non-scaling-stroke"
                />
                <text x={cx} y={cy} fill={printBw ? '#000000' : '#1e242b'}>
                  {label}
                </text>
              </g>
            );
          })}
          {Array.from({ length: rowsCount }, (_, ri) => {
            const label = String(startRow + ri + 1);
            const cx = 18;
            const cy = ri * CELL + CELL / 2;
            // Avoid overlapping top-left corner pill
            const display = ri === 0 ? formatCellCoord(startCol, startRow) : label;
            if (ri === 0) {
              return (
                <g key={`rl-${ri}`}>
                  <rect
                    x={3}
                    y={6}
                    width={Math.max(30, display.length * 12 + 10)}
                    height={22}
                    rx={5}
                    fill={printBw ? '#ffffff' : 'rgba(255,253,248,0.9)'}
                    stroke={printBw ? '#111111' : 'rgba(30,36,43,0.22)'}
                    strokeWidth={printBw ? 1 : 0.75}
                    vectorEffect="non-scaling-stroke"
                  />
                  <text
                    x={3 + Math.max(30, display.length * 12 + 10) / 2}
                    y={17}
                    fill={printBw ? '#000000' : '#1e242b'}
                  >
                    {display}
                  </text>
                </g>
              );
            }
            return (
              <g key={`rl-${ri}`}>
                <rect
                  x={cx - 14}
                  y={cy - 11}
                  width={28}
                  height={22}
                  rx={5}
                  fill={printBw ? '#ffffff' : 'rgba(255,253,248,0.82)'}
                  stroke={printBw ? '#111111' : 'rgba(30,36,43,0.18)'}
                  strokeWidth={printBw ? 1 : 0.75}
                  vectorEffect="non-scaling-stroke"
                />
                <text x={cx} y={cy} fill={printBw ? '#000000' : '#1e242b'}>
                  {label}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}

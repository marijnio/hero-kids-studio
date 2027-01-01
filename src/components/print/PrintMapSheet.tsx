'use client';

import React from 'react';
import type { CampaignDoc, MapDocument, MapGrid } from '@/lib/campaign/types';
import {
  computePrintTiles,
  formatCm,
  type PrintOrientationPreference,
  type TileablePaperSize,
} from '@/lib/maps/grid';
import { PAPER_CONFIGS, type PaperSize } from '@/lib/print/paper';
import { BattlemapGridOverlay } from '@/components/BattlemapGridOverlay';

export type MapScaleMode = 'fit' | 'true-scale';

interface PrintMapSheetProps {
  map: MapDocument | null;
  layer: 'player' | 'dm';
  docs: CampaignDoc[];
  paper: PaperSize;
  scaleMode?: MapScaleMode;
  printBw?: boolean;
  showGrid?: boolean;
  showCoordinates?: boolean;
  orientation?: PrintOrientationPreference;
}

export function PrintMapSheet({
  map,
  layer,
  docs,
  paper,
  scaleMode = 'fit',
  printBw = false,
  showGrid,
  showCoordinates,
  orientation = 'auto',
}: PrintMapSheetProps) {
  if (!map) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-strong bg-cream p-10 text-center text-sm text-ink-muted">
        Selecteer hierboven een plattegrond om de schone Spelerskaart of de Spelleider-sleutelkaart
        te printen.
      </div>
    );
  }

  const isSelphy = paper === '4x6';
  const effectiveShowGrid = showGrid ?? map.grid.enabled;
  const effectiveShowCoordinates = showCoordinates ?? map.grid.showCoordinates;
  const effectiveGrid: MapGrid = {
    ...map.grid,
    enabled: effectiveShowGrid,
    showCoordinates: effectiveShowCoordinates,
  };

  const sortedPins = [...map.pins].sort((a, b) => a.number - b.number);
  const bwImageStyle = printBw
    ? { filter: 'grayscale(100%) contrast(1.22) brightness(1.14)' }
    : undefined;

  const legendSection = layer === 'dm' && sortedPins.length > 0 && (
    <section className="print-avoid-break space-y-1.5">
      <h3
        className={`text-[10px] font-bold uppercase tracking-wider ${
          printBw ? 'text-black' : 'text-ink-muted'
        }`}
      >
        Spelleider Legenda{isSelphy || (scaleMode === 'true-scale' && !isSelphy) ? ` — ${map.title}` : ''}
      </h3>
      <table className={`w-full border-collapse ${isSelphy ? 'text-[8.5px]' : 'text-[10.5px]'}`}>
        <thead>
          <tr className={printBw ? 'bg-neutral-100' : 'bg-linen'}>
            <th className={`border ${printBw ? 'border-black' : 'border-sand'} text-left ${isSelphy ? 'px-1.5 py-0.5 w-7' : 'px-2 py-1 w-10'}`}>#</th>
            {effectiveShowGrid && (
              <th className={`border ${printBw ? 'border-black' : 'border-sand'} text-left ${isSelphy ? 'px-1 py-0.5 w-10' : 'px-2 py-1 w-14'}`}>Vak</th>
            )}
            <th className={`border ${printBw ? 'border-black' : 'border-sand'} text-left ${isSelphy ? 'px-1.5 py-0.5 w-28' : 'px-2 py-1 w-40'}`}>Locatie</th>
            <th className={`border ${printBw ? 'border-black' : 'border-sand'} text-left ${isSelphy ? 'px-1.5 py-0.5' : 'px-2 py-1'}`}>Spelleider-notities</th>
            <th className={`border ${printBw ? 'border-black' : 'border-sand'} text-left ${isSelphy ? 'px-1.5 py-0.5 w-28' : 'px-2 py-1 w-36'}`}>Gekoppeld onderdeel</th>
          </tr>
        </thead>
        <tbody>
          {sortedPins.map((pin) => {
            const linked = docs.find((d) => d.slug === pin.linkedEntitySlug);
            return (
              <tr key={pin.id}>
                <td className={`border ${printBw ? 'border-black' : 'border-sand'} font-bold font-mono text-center ${isSelphy ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}>
                  {pin.number}
                </td>
                {effectiveShowGrid && (
                  <td className={`border ${printBw ? 'border-black' : 'border-sand'} font-mono text-center ${isSelphy ? 'px-1 py-1' : 'px-2 py-1.5'}`}>
                    {pin.gridCell || '—'}
                  </td>
                )}
                <td className={`border ${printBw ? 'border-black' : 'border-sand'} font-semibold ${isSelphy ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}>{pin.label}</td>
                <td className={`border ${printBw ? 'border-black' : 'border-sand'} ${printBw ? 'text-black' : 'text-ink-muted'} ${isSelphy ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}>{pin.notes || '—'}</td>
                <td className={`border ${printBw ? 'border-black' : 'border-sand'} ${isSelphy ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}>
                  {linked ? (
                    <div>
                      <div className="font-semibold">{linked.displayTitle}</div>
                      {(linked.category === 'creatures' || linked.category === 'heroes') && (
                        <div className={`${isSelphy ? 'text-[7.5px]' : 'text-[9px]'} ${printBw ? 'text-black' : 'text-ink-soft'} font-mono`}>
                          H:{String(linked.frontmatter.melee)} A:{String(linked.frontmatter.ranged)}{' '}
                          M:{String(linked.frontmatter.magic)} V:{String(linked.frontmatter.armor)}{' '}
                          LK:{String(linked.frontmatter.health)}
                        </div>
                      )}
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );

  const renderPinBadge = (pin: (typeof sortedPins)[number], size: 'sm' | 'md') => (
    <div
      key={pin.id}
      style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
      className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border-2 font-bold ${
        printBw
          ? 'border-black bg-white text-black'
          : 'border-white bg-amber-brand text-white shadow'
      } ${size === 'sm' ? 'h-5 w-5 text-[9.5px]' : 'h-7 w-7 text-xs'}`}
    >
      {pin.number}
    </div>
  );

  // True-Scale 1:1 Tiled Printing (A4 / Letter only)
  if (scaleMode === 'true-scale' && !isSelphy) {
    const tilePaper: TileablePaperSize = paper;
    const tilePlan = computePrintTiles(effectiveGrid, tilePaper, orientation);
    const pageClass =
      tilePlan.orientation === 'landscape'
        ? PAPER_CONFIGS[paper].landscapePreviewWidthClass
        : PAPER_CONFIGS[paper].previewWidthClass;

    return (
      <div className="space-y-6 print-reset">
        {tilePlan.tiles.map((tile) => {
          const joinHints: string[] = [];
          if (tile.neighbors.left) joinHints.push(`← Deel ${tile.neighbors.left}`);
          if (tile.neighbors.right) joinHints.push(`Deel ${tile.neighbors.right} →`);
          if (tile.neighbors.top) joinHints.push(`↑ Deel ${tile.neighbors.top}`);
          if (tile.neighbors.bottom) joinHints.push(`↓ Deel ${tile.neighbors.bottom}`);

          return (
            <article
              key={tile.index}
              className={`print-page mx-auto ${pageClass} bg-white border border-sand shadow-sm p-3 print:p-0 text-ink`}
            >
              {/* Compact tile strip (≤ 6 mm height) */}
              <header className="flex items-center justify-between gap-2 pb-1 mb-1.5 border-b border-ink/40 text-[9px] leading-tight">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-display font-bold text-[11px] truncate">{map.title}</span>
                  <span className="font-mono uppercase text-[8px] px-1.5 py-0.5 border border-ink/30 rounded shrink-0">
                    Deel {tile.index + 1}/{tilePlan.totalPages} · {tile.rangeLabel}
                  </span>
                  <span className="font-mono text-[8px] text-ink-muted shrink-0">
                    {effectiveGrid.cellSizeMm} mm/vak ({formatCm(tilePlan.totalWidthMm)}×
                    {formatCm(tilePlan.totalHeightMm)} cm)
                  </span>
                </div>
                <div className="font-mono text-[8px] text-ink-muted shrink-0 flex items-center gap-2">
                  {joinHints.length > 0 && <span>Plak: {joinHints.join(' · ')}</span>}
                  {layer === 'dm' && <span className="font-bold text-black">SL-versie</span>}
                  {printBw && <span className="font-bold text-black">Z/W</span>}
                </div>
              </header>

              {/* Inner container with exact physical mm size (never put fixed mm width on .print-page!) */}
              <div
                className={`relative overflow-hidden mx-auto bg-white ${
                  printBw ? 'border border-black' : 'border border-ink/70'
                }`}
                style={{
                  width: `${tile.widthMm}mm`,
                  height: `${tile.heightMm}mm`,
                }}
              >
                {/* Offset full-scale artwork */}
                <div
                  className="relative"
                  style={{
                    width: `${tilePlan.totalWidthMm}mm`,
                    height: `${tilePlan.totalHeightMm}mm`,
                    marginLeft: `-${tile.offsetLeftMm}mm`,
                    marginTop: `-${tile.offsetTopMm}mm`,
                  }}
                >
                  {map.image ? (
                    <img
                      src={map.image}
                      alt={map.title}
                      className="block w-full h-full object-cover"
                      style={{
                        transform: `translate(${effectiveGrid.offsetXPercent}%, ${effectiveGrid.offsetYPercent}%) scale(${
                          effectiveGrid.scalePercent / 100
                        })`,
                        transformOrigin: 'center center',
                        ...bwImageStyle,
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-white flex items-center justify-center text-xs text-ink-soft">
                      Nog geen kaartafbeelding
                    </div>
                  )}
                </div>

                {/* Crisp vector grid strictly for this tile's cells */}
                {effectiveShowGrid && (
                  <BattlemapGridOverlay
                    grid={effectiveGrid}
                    tileRange={{
                      startCol: tile.startCol,
                      endCol: tile.endCol,
                      startRow: tile.startRow,
                      endRow: tile.endRow,
                    }}
                    printBw={printBw}
                  />
                )}

                {/* DM pins positioned inside the full map coordinate space, clipped cleanly to this tile */}
                {layer === 'dm' && sortedPins.length > 0 && (
                  <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div
                      className="relative"
                      style={{
                        width: `${tilePlan.totalWidthMm}mm`,
                        height: `${tilePlan.totalHeightMm}mm`,
                        marginLeft: `-${tile.offsetLeftMm}mm`,
                        marginTop: `-${tile.offsetTopMm}mm`,
                      }}
                    >
                      {sortedPins.map((pin) => renderPinBadge(pin, 'md'))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}

        {legendSection && (
          <article
            className={`print-page mx-auto ${pageClass} bg-white border border-sand shadow-sm p-5 print:p-0 text-ink`}
          >
            {legendSection}
          </article>
        )}
      </div>
    );
  }

  // Fit-to-Page mode (including 4×6" SELPHY)
  const useLandscapePreview =
    isSelphy ||
    orientation === 'landscape' ||
    (orientation === 'auto' &&
      (effectiveShowGrid ? effectiveGrid.columns >= effectiveGrid.rows : true));
  const pageClass = isSelphy
    ? 'max-w-[6in]'
    : useLandscapePreview
      ? PAPER_CONFIGS[paper].landscapePreviewWidthClass
      : PAPER_CONFIGS[paper].previewWidthClass;

  return (
    <div className={isSelphy ? 'space-y-6 print-reset' : 'print-reset'}>
      <article
        className={`print-page mx-auto ${pageClass} bg-white border border-sand shadow-sm ${
          isSelphy ? 'p-2.5 print:p-0 space-y-2' : 'p-5 print:p-0 space-y-4'
        } text-ink`}
      >
        <header
          className={`flex items-end justify-between border-b ${
            printBw ? 'border-black' : 'border-ink'
          } ${isSelphy ? 'pb-1' : 'pb-2'}`}
        >
          <div>
            <div
              className={`${isSelphy ? 'text-[7.5px]' : 'text-[9px]'} font-bold uppercase tracking-widest ${
                printBw ? 'text-black' : 'text-amber-brand'
              }`}
            >
              {layer === 'dm'
                ? 'Spelleider-sleutelkaart — Geheim houden voor spelers'
                : 'Spelerskaart (Plattegrond)'}
              {printBw ? ' · Zwart-wit' : ''}
            </div>
            <h2
              className={`font-display font-bold text-ink ${
                isSelphy ? 'text-base leading-tight' : 'text-2xl'
              }`}
            >
              {map.title}
            </h2>
          </div>
          <span
            className={`${isSelphy ? 'text-[8.5px]' : 'text-[10px]'} font-mono uppercase ${
              printBw ? 'text-black' : 'text-ink-muted'
            }`}
          >
            {effectiveShowGrid
              ? `${effectiveGrid.columns}×${effectiveGrid.rows} vakken`
              : layer === 'dm'
                ? `${map.pins.length} pinnen`
                : 'Schone versie'}
          </span>
        </header>

        <div
          className={`w-full overflow-hidden rounded-lg border ${
            printBw ? 'border-black bg-white' : 'border-sand bg-parchment/30'
          } print-avoid-break flex justify-center`}
        >
          {map.image ? (
            effectiveShowGrid ? (
              <div
                className="relative w-full overflow-hidden bg-white"
                style={{
                  aspectRatio: `${effectiveGrid.columns} / ${effectiveGrid.rows}`,
                  maxHeight: isSelphy ? '82mm' : undefined,
                }}
              >
                <img
                  src={map.image}
                  alt={map.title}
                  className="block w-full h-full object-cover"
                  style={{
                    transform: `translate(${effectiveGrid.offsetXPercent}%, ${effectiveGrid.offsetYPercent}%) scale(${
                      effectiveGrid.scalePercent / 100
                    })`,
                    transformOrigin: 'center center',
                    ...bwImageStyle,
                  }}
                />
                <BattlemapGridOverlay grid={effectiveGrid} printBw={printBw} />
                {layer === 'dm' &&
                  sortedPins.map((pin) => renderPinBadge(pin, isSelphy ? 'sm' : 'md'))}
              </div>
            ) : (
              <div className="relative inline-block max-w-full">
                <img
                  src={map.image}
                  alt={map.title}
                  className={`block max-w-full ${
                    isSelphy ? 'max-h-[82mm] w-auto h-auto' : 'w-full h-auto'
                  }`}
                  style={bwImageStyle}
                />
                {layer === 'dm' &&
                  sortedPins.map((pin) => renderPinBadge(pin, isSelphy ? 'sm' : 'md'))}
              </div>
            )
          ) : (
            <div
              className={`relative w-full ${
                isSelphy ? 'aspect-[3/2]' : 'aspect-[4/3]'
              } bg-white flex items-center justify-center text-sm text-ink-soft overflow-hidden`}
            >
              {effectiveShowGrid && <BattlemapGridOverlay grid={effectiveGrid} printBw={printBw} />}
              <span className="relative z-10 bg-white/90 px-3 py-1 rounded border border-sand">
                Nog geen kaartafbeelding geüpload.
              </span>
            </div>
          )}
        </div>

        {!isSelphy && legendSection}
      </article>

      {isSelphy && legendSection && (
        <article
          className={`print-page mx-auto ${pageClass} bg-white border border-sand shadow-sm p-3 print:p-0 text-ink`}
        >
          {legendSection}
        </article>
      )}
    </div>
  );
}

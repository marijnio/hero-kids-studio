'use client';

import React from 'react';
import type { CampaignDoc } from '@/lib/campaign/types';
import { PAPER_CONFIGS, type PaperSize } from '@/lib/print/paper';

export interface StandeeInstance {
  doc: CampaignDoc;
  copyNumber?: number; // 1, 2, 3... when printing multiple copies of same monster
  key: string;
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    pages.push(items.slice(i, i + size));
  }
  return pages;
}

export function PrintStandeesSheet({
  items,
  paper,
}: {
  items: StandeeInstance[];
  paper: PaperSize;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-strong bg-cream p-10 text-center text-sm text-ink-muted">
        Selecteer hierboven één of meer helden, personages of monsters voor opvouwbare papieren
        miniaturen.
      </div>
    );
  }

  const isSelphy = paper === '4x6';
  const paperConfig = PAPER_CONFIGS[paper];
  const pages = chunkArray(items, paperConfig.standeesPerPage);
  const pageClass = paperConfig.previewWidthClass;

  return (
    <div className="space-y-8 print-reset">
      {pages.map((pageItems, pageIdx) => (
        <section
          key={pageIdx}
          className={`print-page mx-auto ${pageClass} bg-white border border-sand shadow-sm ${
            isSelphy ? 'p-3 print:p-0 space-y-2' : 'p-5 print:p-0 space-y-4'
          }`}
        >
          <div
            className={`flex items-center justify-between text-ink-muted border-b border-sand ${
              isSelphy ? 'text-[8px] pb-1' : 'text-[10px] pb-1.5'
            }`}
          >
            <span className="font-semibold truncate pr-2">
              {isSelphy
                ? 'Knip gestippeld, vouw middellijn, plak voetjes.'
                : 'Opvouwbare Papieren Miniaturen — Knip langs de gestippelde rand, vouw stevig over de middellijn en plak de voetjes samen.'}
            </span>
            <span className="font-mono shrink-0">
              {isSelphy ? `${pageIdx + 1}/${pages.length}` : `Pagina ${pageIdx + 1}`}
            </span>
          </div>

          <div
            className={
              isSelphy
                ? 'grid grid-cols-2 gap-2 items-start'
                : 'grid grid-cols-2 sm:grid-cols-4 gap-4 items-start'
            }
          >
            {pageItems.map(({ doc, copyNumber, key }) => {
              const img = typeof doc.frontmatter.image === 'string' ? doc.frontmatter.image : '';
              return (
                <div
                  key={key}
                  className="cut-guide print-avoid-break mx-auto w-[42mm] bg-white flex flex-col items-stretch overflow-hidden"
                >
                  {/* Top Base Tab (back side) */}
                  <div className="h-[11mm] border-b border-dashed border-sand-strong flex items-center justify-center gap-1 text-[7px] uppercase tracking-wider text-ink-soft bg-parchment/50 rotate-180">
                    {copyNumber !== undefined && (
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-ink text-[8px] font-bold text-ink">
                        {copyNumber}
                      </span>
                    )}
                    <span>▲ Vouw &amp; plak voetje</span>
                  </div>

                  {/* Inverted Back Side */}
                  <div className="p-2 flex flex-col items-center justify-between h-[48mm] rotate-180 bg-white">
                    <div className="h-[34mm] w-full flex items-center justify-center overflow-hidden">
                      {img ? (
                        <img
                          src={img}
                          alt={`${doc.displayTitle} achterkant`}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-[9px] text-ink-soft italic">Geen illustratie</span>
                      )}
                    </div>
                    <div className="w-full text-center border-t border-sand/60 pt-1">
                      <span className="font-display text-[10px] font-bold text-ink leading-tight block truncate">
                        {doc.displayTitle}
                      </span>
                    </div>
                  </div>

                  {/* Center Tent Fold Line */}
                  <div className="fold-guide relative py-0.5 text-center bg-linen/40">
                    <span className="text-[7px] font-mono uppercase tracking-widest text-ink-muted">
                      ✂ Vouw hier (boven)
                    </span>
                  </div>

                  {/* Upright Front Side */}
                  <div className="p-2 flex flex-col items-center justify-between h-[48mm] bg-white">
                    <div className="h-[34mm] w-full flex items-center justify-center overflow-hidden">
                      {img ? (
                        <img
                          src={img}
                          alt={`${doc.displayTitle} voorkant`}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-[9px] text-ink-soft italic">Geen illustratie</span>
                      )}
                    </div>
                    <div className="w-full text-center border-t border-sand/60 pt-1">
                      <span className="font-display text-[10px] font-bold text-ink leading-tight block truncate">
                        {doc.displayTitle}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Base Tab (front side) */}
                  <div className="h-[11mm] border-t border-dashed border-sand-strong flex items-center justify-center gap-1 text-[7px] uppercase tracking-wider text-ink-soft bg-parchment/50">
                    {copyNumber !== undefined && (
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-ink text-[8px] font-bold text-ink">
                        {copyNumber}
                      </span>
                    )}
                    <span>▼ Vouw &amp; plak voetje</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

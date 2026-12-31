'use client';

import React from 'react';
import type { CampaignDoc } from '@/lib/campaign/types';

function chunkArray<T>(items: T[], size: number): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    pages.push(items.slice(i, i + size));
  }
  return pages;
}

export function PrintStandeesSheet({
  docs,
  paper,
}: {
  docs: CampaignDoc[];
  paper: 'a4' | 'letter';
}) {
  if (docs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-strong bg-cream p-10 text-center text-sm text-ink-muted">
        Select one or more heroes, NPCs, or creatures above to generate foldable paper standees.
      </div>
    );
  }

  const pages = chunkArray(docs, 4);
  const pageClass = paper === 'a4' ? 'max-w-[210mm]' : 'max-w-[8.5in]';

  return (
    <div className="space-y-8 print-reset">
      {pages.map((pageDocs, pageIdx) => (
        <section
          key={pageIdx}
          className={`print-page mx-auto ${pageClass} bg-white border border-sand shadow-sm p-5 print:p-0 space-y-4`}
        >
          <div className="flex items-center justify-between text-[10px] text-ink-muted border-b border-sand pb-1.5">
            <span className="font-semibold">
              Foldable Paper Standees — Cut along dashed outer border, fold firmly along the center line, tape bottom tabs together.
            </span>
            <span className="font-mono">Page {pageIdx + 1}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-start">
            {pageDocs.map((doc) => {
              const img = typeof doc.frontmatter.image === 'string' ? doc.frontmatter.image : '';
              return (
                <div
                  key={`${doc.category}-${doc.slug}`}
                  className="cut-guide print-avoid-break mx-auto w-[42mm] bg-white flex flex-col items-stretch overflow-hidden"
                >
                  {/* Top Base Tab (folds back) */}
                  <div className="h-[10mm] border-b border-dashed border-sand-strong flex items-center justify-center text-[7px] uppercase tracking-wider text-ink-soft bg-parchment/50 rotate-180">
                    ▲ Fold &amp; Glue/Tape Base
                  </div>

                  {/* Inverted Back Side */}
                  <div className="p-2 flex flex-col items-center justify-between h-[48mm] rotate-180 bg-white">
                    <div className="h-[34mm] w-full flex items-center justify-center overflow-hidden">
                      {img ? (
                        <img
                          src={img}
                          alt={`${doc.displayTitle} back`}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-[9px] text-ink-soft italic">No art</span>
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
                      ✂ Fold Here (Top)
                    </span>
                  </div>

                  {/* Upright Front Side */}
                  <div className="p-2 flex flex-col items-center justify-between h-[48mm] bg-white">
                    <div className="h-[34mm] w-full flex items-center justify-center overflow-hidden">
                      {img ? (
                        <img
                          src={img}
                          alt={`${doc.displayTitle} front`}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-[9px] text-ink-soft italic">No art</span>
                      )}
                    </div>
                    <div className="w-full text-center border-t border-sand/60 pt-1">
                      <span className="font-display text-[10px] font-bold text-ink leading-tight block truncate">
                        {doc.displayTitle}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Base Tab */}
                  <div className="h-[10mm] border-t border-dashed border-sand-strong flex items-center justify-center text-[7px] uppercase tracking-wider text-ink-soft bg-parchment/50">
                    ▼ Fold &amp; Glue/Tape Base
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

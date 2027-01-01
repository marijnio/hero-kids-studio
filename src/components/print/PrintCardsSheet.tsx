'use client';

import React from 'react';
import { CATEGORY_SINGULAR } from '@/lib/campaign/paths';
import type { CampaignDoc } from '@/lib/campaign/types';
import { DicePoolStrip } from '../DicePoolStrip';

function chunkArray<T>(items: T[], size: number): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    pages.push(items.slice(i, i + size));
  }
  return pages;
}

const ITEM_KIND_LABEL: Record<string, string> = {
  uitrusting: 'Uitrusting',
  voorwerp: 'Voorwerp',
  voordeel: 'Voordeel',
};

export function PrintCardsSheet({
  docs,
  paper,
}: {
  docs: CampaignDoc[];
  paper: 'a4' | 'letter';
}) {
  if (docs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-strong bg-cream p-10 text-center text-sm text-ink-muted">
        Selecteer hierboven één of meer onderdelen om je 3×3 speelkaarten te bekijken.
      </div>
    );
  }

  const pages = chunkArray(docs, 9);
  const pageClass = paper === 'a4' ? 'max-w-[210mm]' : 'max-w-[8.5in]';

  return (
    <div className="space-y-8 print-reset">
      {pages.map((pageDocs, pageIdx) => (
        <section
          key={pageIdx}
          className={`print-page mx-auto ${pageClass} bg-white border border-sand shadow-sm p-4 print:p-0`}
        >
          <div className="print-cards-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pageDocs.map((doc) => {
              const isHeroOrCreature =
                doc.category === 'heroes' || doc.category === 'creatures';
              const isItem = doc.category === 'items';
              const isNpc = doc.category === 'npcs';
              const img = typeof doc.frontmatter.image === 'string' ? doc.frontmatter.image : '';
              const skills = Array.isArray(doc.frontmatter.skills) ? doc.frontmatter.skills.map(String) : [];
              const inventory = Array.isArray(doc.frontmatter.inventory) ? doc.frontmatter.inventory.map(String) : [];
              const tags = Array.isArray(doc.frontmatter.tags) ? doc.frontmatter.tags : [];

              return (
                <div
                  key={`${doc.category}-${doc.slug}`}
                  className="cut-guide print-avoid-break rounded-md bg-white p-2.5 flex flex-col justify-between min-h-[86mm] relative"
                >
                  {/* Card Header */}
                  <div className="border-b border-sand pb-1 mb-1 flex items-start justify-between gap-1.5">
                    <h3 className="font-display text-sm font-bold text-ink leading-tight">
                      {doc.displayTitle}
                    </h3>
                    <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-linen text-ink-muted shrink-0">
                      {CATEGORY_SINGULAR[doc.category]}
                    </span>
                  </div>

                  {/* Illustration */}
                  <div className="h-[28mm] flex items-center justify-center bg-white my-0.5 overflow-hidden">
                    {img ? (
                      <img
                        src={img}
                        alt={doc.displayTitle}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <div className="text-[9.5px] text-ink-soft italic">Geen illustratie</div>
                    )}
                  </div>

                  {/* Stats / Official Hero Kids Card Blocks */}
                  <div className="space-y-1 mt-1">
                    {isHeroOrCreature && (
                      <>
                        <DicePoolStrip
                          compact
                          printableHealthBoxes
                          melee={Number(doc.frontmatter.melee)}
                          ranged={Number(doc.frontmatter.ranged)}
                          magic={Number(doc.frontmatter.magic)}
                          armor={Number(doc.frontmatter.armor)}
                          health={Number(doc.frontmatter.health)}
                        />
                        <div className="text-[8.2px] leading-tight text-ink bg-parchment/70 border border-sand/70 rounded px-1.5 py-1 space-y-0.5">
                          {Boolean(doc.frontmatter.normal_attack) && (
                            <p>
                              <strong className="text-ink">Normaal:</strong>{' '}
                              {String(doc.frontmatter.normal_attack)}
                            </p>
                          )}
                          {Boolean(doc.frontmatter.special_move) && (
                            <p>
                              <strong className="text-amber-deep">Speciaal:</strong>{' '}
                              {String(doc.frontmatter.special_move)}
                            </p>
                          )}
                          {Boolean(doc.frontmatter.bonus_ability) && (
                            <p>
                              <strong className="text-indigo-brand">Bonus:</strong>{' '}
                              {String(doc.frontmatter.bonus_ability)}
                            </p>
                          )}
                        </div>
                        {(skills.length > 0 || inventory.length > 0) && (
                          <div className="text-[7.5px] text-ink-muted leading-tight flex flex-wrap gap-x-2 gap-y-0.5 pt-0.5">
                            {skills.length > 0 && (
                              <span><strong className="text-ink">Vaard.:</strong> {skills.join(', ')}</span>
                            )}
                            {inventory.length > 0 && (
                              <span><strong className="text-ink">Spullen:</strong> {inventory.join(', ')}</span>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {isItem && (
                      <div className="space-y-1">
                        <div className="text-[8.5px] font-bold uppercase text-amber-deep">
                          {ITEM_KIND_LABEL[String(doc.frontmatter.item_kind)] || 'Voorwerp'} · {String(doc.frontmatter.uses || '1 gebruik')}
                        </div>
                        <p className="text-[9.5px] leading-snug text-ink bg-parchment/80 border border-sand/70 rounded px-1.5 py-1.5">
                          {String(doc.frontmatter.effect || '')}
                        </p>
                      </div>
                    )}

                    {isNpc && (
                      <div className="space-y-0.5 text-[9.5px] bg-parchment/80 border border-sand/70 rounded px-1.5 py-1.5">
                        <div>
                          <strong>Rol:</strong> {String(doc.frontmatter.role || '—')}
                        </div>
                        <div>
                          <strong>Houding:</strong> {String(doc.frontmatter.attitude || '—')}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-1 pt-1 border-t border-sand/50 flex items-center justify-between gap-1 text-[7.5px] text-ink-soft">
                    <span className="truncate">
                      {tags.slice(0, 3).map((t) => `#${String(t)}`).join(' ')}
                    </span>
                    <span className="font-mono shrink-0">✂ knip</span>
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

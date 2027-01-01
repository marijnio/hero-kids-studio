'use client';

import React from 'react';
import type { CampaignDoc, MapDocument } from '@/lib/campaign/types';
import { PAPER_CONFIGS, type PaperSize } from '@/lib/print/paper';

export function PrintMapSheet({
  map,
  layer,
  docs,
  paper,
}: {
  map: MapDocument | null;
  layer: 'player' | 'dm';
  docs: CampaignDoc[];
  paper: PaperSize;
}) {
  if (!map) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-strong bg-cream p-10 text-center text-sm text-ink-muted">
        Selecteer hierboven een plattegrond om de schone Spelerskaart of de Spelleider-sleutelkaart
        te printen.
      </div>
    );
  }

  const isSelphy = paper === '4x6';
  const pageClass = isSelphy ? 'max-w-[6in]' : PAPER_CONFIGS[paper].previewWidthClass;
  const sortedPins = [...map.pins].sort((a, b) => a.number - b.number);

  const legendSection = layer === 'dm' && sortedPins.length > 0 && (
    <section className="print-avoid-break space-y-1.5">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
        Spelleider Legenda{isSelphy ? ` — ${map.title}` : ''}
      </h3>
      <table className={`w-full border-collapse ${isSelphy ? 'text-[8.5px]' : 'text-[10.5px]'}`}>
        <thead>
          <tr className="bg-linen">
            <th className={`border border-sand text-left ${isSelphy ? 'px-1.5 py-0.5 w-7' : 'px-2 py-1 w-10'}`}>#</th>
            <th className={`border border-sand text-left ${isSelphy ? 'px-1.5 py-0.5 w-28' : 'px-2 py-1 w-40'}`}>Locatie</th>
            <th className={`border border-sand text-left ${isSelphy ? 'px-1.5 py-0.5' : 'px-2 py-1'}`}>Spelleider-notities</th>
            <th className={`border border-sand text-left ${isSelphy ? 'px-1.5 py-0.5 w-28' : 'px-2 py-1 w-36'}`}>Gekoppeld onderdeel</th>
          </tr>
        </thead>
        <tbody>
          {sortedPins.map((pin) => {
            const linked = docs.find((d) => d.slug === pin.linkedEntitySlug);
            return (
              <tr key={pin.id}>
                <td className={`border border-sand font-bold font-mono text-center ${isSelphy ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}>
                  {pin.number}
                </td>
                <td className={`border border-sand font-semibold ${isSelphy ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}>{pin.label}</td>
                <td className={`border border-sand text-ink-muted ${isSelphy ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}>{pin.notes || '—'}</td>
                <td className={`border border-sand ${isSelphy ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}>
                  {linked ? (
                    <div>
                      <div className="font-semibold">{linked.displayTitle}</div>
                      {(linked.category === 'creatures' || linked.category === 'heroes') && (
                        <div className={`${isSelphy ? 'text-[7.5px]' : 'text-[9px]'} text-ink-soft font-mono`}>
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

  return (
    <div className={isSelphy ? 'space-y-6 print-reset' : 'print-reset'}>
      <article
        className={`print-page mx-auto ${pageClass} bg-white border border-sand shadow-sm ${
          isSelphy ? 'p-2.5 print:p-0 space-y-2' : 'p-5 print:p-0 space-y-4'
        } text-ink`}
      >
        <header className={`flex items-end justify-between border-b border-ink ${isSelphy ? 'pb-1' : 'pb-2'}`}>
          <div>
            <div className={`${isSelphy ? 'text-[7.5px]' : 'text-[9px]'} font-bold uppercase tracking-widest text-amber-brand`}>
              {layer === 'dm'
                ? 'Spelleider-sleutelkaart — Geheim houden voor spelers'
                : 'Spelerskaart (Plattegrond)'}
            </div>
            <h2 className={`font-display font-bold text-ink ${isSelphy ? 'text-base leading-tight' : 'text-2xl'}`}>
              {map.title}
            </h2>
          </div>
          <span className={`${isSelphy ? 'text-[8.5px]' : 'text-[10px]'} font-mono uppercase text-ink-muted`}>
            {layer === 'dm' ? `${map.pins.length} pinnen` : 'Schone versie'}
          </span>
        </header>

        <div className="w-full overflow-hidden rounded-lg border border-sand print-avoid-break flex justify-center bg-parchment/30">
          {map.image ? (
            <div className="relative inline-block max-w-full">
              <img
                src={map.image}
                alt={map.title}
                className={`block max-w-full ${isSelphy ? 'max-h-[82mm] w-auto h-auto' : 'w-full h-auto'}`}
              />
              {layer === 'dm' &&
                sortedPins.map((pin) => (
                  <div
                    key={pin.id}
                    style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border-2 border-white bg-amber-brand text-white font-bold shadow ${
                      isSelphy ? 'h-5 w-5 text-[9.5px]' : 'h-7 w-7 text-xs'
                    }`}
                  >
                    {pin.number}
                  </div>
                ))}
            </div>
          ) : (
            <div className={`w-full ${isSelphy ? 'aspect-[3/2]' : 'aspect-[4/3]'} bg-parchment flex items-center justify-center text-sm text-ink-soft`}>
              Nog geen kaartafbeelding geüpload.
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

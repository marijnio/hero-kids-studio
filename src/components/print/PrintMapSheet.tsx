'use client';

import React from 'react';
import type { CampaignDoc, MapDocument } from '@/lib/campaign/types';

export function PrintMapSheet({
  map,
  layer,
  docs,
  paper,
}: {
  map: MapDocument | null;
  layer: 'player' | 'dm';
  docs: CampaignDoc[];
  paper: 'a4' | 'letter';
}) {
  if (!map) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-strong bg-cream p-10 text-center text-sm text-ink-muted">
        Select a map above to print either the clean Player Map or the pinned DM Key.
      </div>
    );
  }

  const pageClass = paper === 'a4' ? 'max-w-[210mm]' : 'max-w-[8.5in]';
  const sortedPins = [...map.pins].sort((a, b) => a.number - b.number);

  return (
    <article
      className={`print-page mx-auto ${pageClass} bg-white border border-sand shadow-sm p-5 print:p-0 space-y-4 text-ink`}
    >
      <header className="flex items-end justify-between border-b border-ink pb-2">
        <div>
          <div className="text-[9px] font-bold uppercase tracking-widest text-amber-brand">
            {layer === 'dm' ? 'DM Key Map — Keep Hidden From Players' : 'Player Tabletop Map'}
          </div>
          <h2 className="font-display text-2xl font-bold text-ink">{map.title}</h2>
        </div>
        <span className="text-[10px] font-mono uppercase text-ink-muted">
          {layer === 'dm' ? `${map.pins.length} pins` : 'Clean View'}
        </span>
      </header>

      {/* Map Artwork Container */}
      <div className="relative w-full overflow-hidden rounded-lg border border-sand print-avoid-break">
        {map.image ? (
          <img src={map.image} alt={map.title} className="w-full h-auto block" />
        ) : (
          <div className="aspect-[4/3] bg-parchment flex items-center justify-center text-sm text-ink-soft">
            No map artwork uploaded yet.
          </div>
        )}

        {layer === 'dm' &&
          sortedPins.map((pin) => (
            <div
              key={pin.id}
              style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-amber-brand text-white text-xs font-bold shadow"
            >
              {pin.number}
            </div>
          ))}
      </div>

      {/* DM Legend Table */}
      {layer === 'dm' && sortedPins.length > 0 && (
        <section className="print-avoid-break space-y-1.5">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
            DM Key Legend
          </h3>
          <table className="w-full border-collapse text-[10.5px]">
            <thead>
              <tr className="bg-linen">
                <th className="border border-sand px-2 py-1 text-left w-10">#</th>
                <th className="border border-sand px-2 py-1 text-left w-40">Location</th>
                <th className="border border-sand px-2 py-1 text-left">DM Notes</th>
                <th className="border border-sand px-2 py-1 text-left w-36">Linked Entity</th>
              </tr>
            </thead>
            <tbody>
              {sortedPins.map((pin) => {
                const linked = docs.find((d) => d.slug === pin.linkedEntitySlug);
                return (
                  <tr key={pin.id}>
                    <td className="border border-sand px-2 py-1.5 font-bold font-mono text-center">
                      {pin.number}
                    </td>
                    <td className="border border-sand px-2 py-1.5 font-semibold">{pin.label}</td>
                    <td className="border border-sand px-2 py-1.5 text-ink-muted">{pin.notes || '—'}</td>
                    <td className="border border-sand px-2 py-1.5">
                      {linked ? (
                        <div>
                          <div className="font-semibold">{linked.displayTitle}</div>
                          {(linked.category === 'creatures' || linked.category === 'heroes') && (
                            <div className="text-[9px] text-ink-soft font-mono">
                              M:{String(linked.frontmatter.melee)} R:{String(linked.frontmatter.ranged)}{' '}
                              Mg:{String(linked.frontmatter.magic)} A:{String(linked.frontmatter.armor)}{' '}
                              HP:{String(linked.frontmatter.health)}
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
      )}
    </article>
  );
}

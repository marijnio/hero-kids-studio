'use client';

import React, { useMemo } from 'react';
import { CATEGORY_SINGULAR } from '@/lib/campaign/paths';
import type { CampaignDoc, CampaignIndex } from '@/lib/campaign/types';
import { resolveWikiLink } from '@/lib/campaign/wikilinks';
import { DicePoolStrip } from '../DicePoolStrip';
import { MarkdownPreview } from '../MarkdownPreview';

export function PrintSessionSheet({
  session,
  index,
  paper,
}: {
  session: CampaignDoc | null;
  index: CampaignIndex;
  paper: 'a4' | 'letter';
}) {
  const linkedEntities = useMemo(() => {
    if (!session) return { combatants: [] as CampaignDoc[], npcs: [] as CampaignDoc[], items: [] as CampaignDoc[] };

    const slugSet = new Set<string>();
    const featured = Array.isArray(session.frontmatter.featured_entities)
      ? session.frontmatter.featured_entities
      : [];
    for (const f of featured) {
      if (typeof f === 'string') slugSet.add(f);
    }
    for (const out of session.outgoingLinks) {
      slugSet.add(out);
    }

    const seen = new Set<string>();
    const resolvedDocs: CampaignDoc[] = [];
    for (const ref of slugSet) {
      const r = resolveWikiLink(ref, index.docs, index.maps);
      if (r?.kind === 'doc') {
        const key = `${r.category}/${r.slug}`;
        if (!seen.has(key)) {
          seen.add(key);
          const d = index.byCategory[r.category].find((x) => x.slug === r.slug);
          if (d && d.category !== 'sessions' && d.category !== 'rules') {
            resolvedDocs.push(d);
          }
        }
      }
    }

    return {
      combatants: resolvedDocs.filter((d) => d.category === 'creatures' || d.category === 'heroes'),
      npcs: resolvedDocs.filter((d) => d.category === 'npcs'),
      items: resolvedDocs.filter((d) => d.category === 'items'),
    };
  }, [session, index]);

  if (!session) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-strong bg-cream p-10 text-center text-sm text-ink-muted">
        Kies hierboven een sessie om het 1-pagina Spelleider-sessieblad samen te stellen.
      </div>
    );
  }

  const pageClass = paper === 'a4' ? 'max-w-[210mm]' : 'max-w-[8.5in]';

  return (
    <article
      className={`print-page mx-auto ${pageClass} bg-white border border-sand shadow-sm p-6 print:p-0 space-y-4 text-ink`}
    >
      <header className="border-b-2 border-ink pb-2.5 flex items-end justify-between gap-4">
        <div>
          <div className="text-[9px] font-bold uppercase tracking-widest text-amber-brand">
            {index.config.campaign_title} · Spelleider-sessieblad
          </div>
          <h2 className="font-display text-2xl font-bold text-ink leading-tight mt-0.5">
            #{String(session.frontmatter.session_number ?? '?').padStart(2, '0')} — {session.displayTitle}
          </h2>
        </div>
        <div className="text-right text-[10px] font-mono text-ink-muted shrink-0">
          <div>{String(session.frontmatter.date || 'Ongepland')}</div>
          <div className="uppercase font-bold text-ink">
            {session.frontmatter.status === 'played' ? 'Gespeeld' : 'Gepland'}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        <div className="md:col-span-7 space-y-2 text-[11px] leading-snug">
          <div className="rounded-lg border border-sand/80 p-3 bg-white">
            <MarkdownPreview markdown={session.content} compact />
          </div>
        </div>

        <div className="md:col-span-5 space-y-3">
          {linkedEntities.combatants.length > 0 && (
            <section className="space-y-1.5 print-avoid-break">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-crimson-brand border-b border-sand pb-0.5">
                Helden &amp; Monsters (Statblokken)
              </h3>
              {linkedEntities.combatants.map((c) => (
                <div
                  key={`${c.category}-${c.slug}`}
                  className="rounded-md border border-sand p-2 bg-parchment/45 space-y-1 print-avoid-break"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-xs font-bold text-ink">{c.displayTitle}</span>
                    <span className="text-[8px] font-bold uppercase text-ink-soft">
                      {CATEGORY_SINGULAR[c.category]}
                    </span>
                  </div>
                  <DicePoolStrip
                    compact
                    printableHealthBoxes
                    melee={Number(c.frontmatter.melee)}
                    ranged={Number(c.frontmatter.ranged)}
                    magic={Number(c.frontmatter.magic)}
                    armor={Number(c.frontmatter.armor)}
                    health={Number(c.frontmatter.health)}
                  />
                  {Boolean(c.frontmatter.special_move) && (
                    <p className="text-[8.5px] text-ink-muted leading-tight">
                      <strong>Speciaal:</strong> {String(c.frontmatter.special_move)}
                    </p>
                  )}
                  {Boolean(c.frontmatter.bonus_ability) && (
                    <p className="text-[8.5px] text-ink-muted leading-tight">
                      <strong>Bonus:</strong> {String(c.frontmatter.bonus_ability)}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {linkedEntities.npcs.length > 0 && (
            <section className="space-y-1 print-avoid-break">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-emerald-brand border-b border-sand pb-0.5">
                Belangrijke Personages
              </h3>
              {linkedEntities.npcs.map((n) => (
                <div
                  key={n.slug}
                  className="rounded-md border border-sand p-2 bg-white text-[9.5px] print-avoid-break"
                >
                  <div className="font-bold text-ink">{n.displayTitle}</div>
                  <div className="text-ink-muted">
                    {String(n.frontmatter.role || 'Personage')} · {String(n.frontmatter.attitude || '')}
                  </div>
                </div>
              ))}
            </section>
          )}

          {linkedEntities.items.length > 0 && (
            <section className="space-y-1 print-avoid-break">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-amber-deep border-b border-sand pb-0.5">
                Uitrusting &amp; Voorwerpen
              </h3>
              {linkedEntities.items.map((item) => (
                <div
                  key={item.slug}
                  className="rounded-md border border-sand p-2 bg-white text-[9.5px] print-avoid-break"
                >
                  <div className="flex justify-between gap-1">
                    <span className="font-bold text-ink">{item.displayTitle}</span>
                    <span className="text-[8.5px] text-amber-deep font-semibold">
                      {String(item.frontmatter.uses || '')}
                    </span>
                  </div>
                  <div className="text-ink-muted leading-tight mt-0.5">
                    {String(item.frontmatter.effect || '')}
                  </div>
                </div>
              ))}
            </section>
          )}

          <section className="rounded-md border border-dashed border-sand-strong p-2.5 space-y-1.5 print-avoid-break">
            <div className="text-[9px] font-bold uppercase tracking-wider text-ink-soft">
              Speltafel-notities &amp; Heldensterren
            </div>
            <div className="h-24 border-b border-sand/60" />
          </section>
        </div>
      </div>
    </article>
  );
}

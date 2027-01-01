'use client';

import React, { useMemo } from 'react';
import { CATEGORY_SINGULAR } from '@/lib/campaign/paths';
import type { CampaignDoc, CampaignIndex } from '@/lib/campaign/types';
import { resolveWikiLink } from '@/lib/campaign/wikilinks';
import { PAPER_CONFIGS, type PaperSize } from '@/lib/print/paper';
import { DicePoolStrip } from '../DicePoolStrip';
import { MarkdownPreview } from '../MarkdownPreview';

export function PrintSessionSheet({
  session,
  index,
  paper,
}: {
  session: CampaignDoc | null;
  index: CampaignIndex;
  paper: PaperSize;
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

  const isSelphy = paper === '4x6';
  const pageClass = PAPER_CONFIGS[paper].previewWidthClass;

  return (
    <article
      className={`${isSelphy ? 'print-page-flow' : 'print-page'} mx-auto ${pageClass} bg-white border border-sand shadow-sm ${
        isSelphy ? 'p-3.5 print:p-0 space-y-3' : 'p-6 print:p-0 space-y-4'
      } text-ink`}
    >
      <header className="border-b-2 border-ink pb-2 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div
            className={`font-bold uppercase tracking-widest text-amber-brand ${
              isSelphy ? 'text-[8px]' : 'text-[9px]'
            }`}
          >
            {index.config.campaign_title} · Spelleider-sessieblad
          </div>
          <h2
            className={`font-display font-bold text-ink leading-tight mt-0.5 ${
              isSelphy ? 'text-lg' : 'text-2xl'
            }`}
          >
            #{String(session.frontmatter.session_number ?? '?').padStart(2, '0')} — {session.displayTitle}
          </h2>
        </div>
        <div
          className={`text-right font-mono text-ink-muted shrink-0 ${
            isSelphy ? 'text-[9px]' : 'text-[10px]'
          }`}
        >
          <div>{String(session.frontmatter.date || 'Ongepland')}</div>
          <div className="uppercase font-bold text-ink">
            {session.frontmatter.status === 'played' ? 'Gespeeld' : 'Gepland'}
          </div>
        </div>
      </header>

      <div
        className={
          isSelphy
            ? 'grid grid-cols-1 gap-3 items-start'
            : 'grid grid-cols-1 md:grid-cols-12 gap-4 items-start'
        }
      >
        <div
          className={`${
            isSelphy ? 'space-y-1.5 text-[10px]' : 'md:col-span-7 space-y-2 text-[11px]'
          } leading-snug`}
        >
          <div className={`rounded-lg border border-sand/80 bg-white ${isSelphy ? 'p-2.5' : 'p-3'}`}>
            <MarkdownPreview markdown={session.content} compact />
          </div>
        </div>

        <div className={`${isSelphy ? 'space-y-2.5' : 'md:col-span-5 space-y-3'}`}>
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
            <div className={`${isSelphy ? 'h-14' : 'h-24'} border-b border-sand/60`} />
          </section>
        </div>
      </div>
    </article>
  );
}

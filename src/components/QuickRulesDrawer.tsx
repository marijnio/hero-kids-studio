'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Search, Shield, Skull, Sparkles, Sword, X, ArrowRight } from 'lucide-react';
import { DIFFICULTY_THRESHOLDS, GLOSSARY_NL } from '@/lib/rules/hero-kids-nl';

export function QuickRulesDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_NL.slice(0, 12);
    return GLOSSARY_NL.filter(
      (g) => g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div className="no-print print:hidden fixed inset-0 z-[75] flex justify-end">
      <div className="flex-1 bg-ink/35 backdrop-blur-[1px]" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Snelle Spelregels"
        className="w-full max-w-md bg-cream border-l border-sand shadow-2xl h-full flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-sand bg-linen/70">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-brand" />
            <h2 className="font-display text-lg font-semibold text-ink">
              Spelregels Spiekbrief
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-sand/60"
            aria-label="Sluit spiekbrief"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Combat Cheat Sheet */}
          <section className="rounded-xl border border-sand bg-parchment/70 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-amber-deep text-[10px]">
              <Sword className="w-3.5 h-3.5" /> Gevecht &amp; Beurt in 10 seconden
            </div>
            <ul className="space-y-1 text-ink leading-relaxed list-disc pl-4">
              <li><strong>Initiatief:</strong> 1d6 helden vs. 1d6 monsters (gelijk = helden).</li>
              <li><strong>Beurt:</strong> 1 Actie + max. 4 velden verplaatsen (willekeurige volgorde).</li>
              <li><strong>Raken:</strong> hoogste enkele d6 telt! Gelijkspel = aanvaller wint (1 schade).</li>
              <li><strong>Bereik:</strong> Handwapen naast je · Afstand 6 velden (−1 d6 naast je) · Magie 4 velden.</li>
              <li><strong>Levenskracht:</strong> Helden <code>KO / Gewond / Gekneusd</code> (3 vakken).</li>
            </ul>
          </section>

          {/* Thresholds & Statuses */}
          <section className="grid grid-cols-3 gap-2">
            {DIFFICULTY_THRESHOLDS.map((d) => (
              <div
                key={d.label}
                className="rounded-xl border border-sand bg-white p-2.5 text-center"
              >
                <div className="text-[10px] font-bold uppercase text-ink-soft">{d.label}</div>
                <div className="font-display text-2xl font-bold text-amber-deep leading-tight">
                  {d.target}+
                </div>
              </div>
            ))}
          </section>

          <section className="rounded-xl border border-sand bg-white p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-indigo-brand text-[10px]">
              <Shield className="w-3.5 h-3.5" /> Statussen &amp; Genezing
            </div>
            <div className="space-y-1 text-ink-muted leading-relaxed">
              <p><strong className="text-ink">Bezig:</strong> aangevallen sinds vorige beurt of naast 2 vijanden.</p>
              <p><strong className="text-ink">Gevallen:</strong> eigen acties −1 d6 · handwapen tegen +1 d6 · afstand verdediging +1 d6 · opstaan kost 2 velden.</p>
              <p><strong className="text-ink">Dekking:</strong> +1 verdedigings-d6 achter obstakel.</p>
              <p><strong className="text-ink">Toverdrank (1 actie):</strong> alle schade weg · <strong className="text-ink">Uitrusten:</strong> 1 schade weg.</p>
            </div>
          </section>

          {/* Quick Glossary Search */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-ink-muted text-[10px]">
                <Sparkles className="w-3.5 h-3.5 text-amber-brand" /> Woordenlijst zoeken
              </div>
              <span className="text-[10px] text-ink-soft">{GLOSSARY_NL.length} begrippen</span>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-ink-soft absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Zoek bijv. bezig, dekking, splitsen..."
                className="w-full rounded-xl border border-sand bg-white pl-8 pr-3 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-emerald-brand/35"
              />
            </div>

            <div className="space-y-2">
              {filteredGlossary.length === 0 ? (
                <p className="text-xs text-ink-soft italic py-2">Geen begrippen gevonden.</p>
              ) : (
                filteredGlossary.map((g) => (
                  <div
                    key={g.term}
                    className="rounded-xl border border-sand/80 bg-parchment/50 p-2.5"
                  >
                    <div className="font-bold text-ink">{g.term}</div>
                    <p className="text-ink-muted mt-0.5 leading-relaxed">{g.definition}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <div className="p-4 border-t border-sand bg-linen/50 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
            <Skull className="w-3.5 h-3.5" /> Officiële Hero Kids NL
          </span>
          <Link
            href="/rules"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-brand px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            Volledige Spelregels <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>
    </div>
  );
}

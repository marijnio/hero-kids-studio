'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Dices,
  Plus,
  Search,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import {
  DIFFICULTY_THRESHOLDS,
  GLOSSARY_NL,
  OFFICIAL_INVENTORY,
  OFFICIAL_SKILLS,
  RULE_SECTIONS,
  calculateTestSuccessProbability,
  type SkillPool,
} from '@/lib/rules/hero-kids-nl';
import { useCampaign } from './CampaignProvider';

type RulesTab = 'handboek' | 'calculator' | 'woordenlijst' | 'huisregels';

export function RulesCompendium() {
  const { index, loading, openCreateModal } = useCampaign();
  const [tab, setTab] = useState<RulesTab>('handboek');
  const [activeSectionId, setActiveSectionId] = useState<string>('all');
  const [ruleSearch, setRuleSearch] = useState('');
  const [glossarySearch, setGlossarySearch] = useState('');
  const [houseFilter, setHouseFilter] = useState<'all' | 'core' | 'house-rule'>('all');

  // Interactive Bekwaamheidstoets calculator state
  const [calcPool, setCalcPool] = useState<SkillPool>('Intelligentie');
  const [poolDice, setPoolDice] = useState(1);
  const [hasBonus, setHasBonus] = useState(true);
  const [threshold, setThreshold] = useState(4);

  const totalDice = 1 + poolDice + (hasBonus ? 1 : 0);
  const successPct = calculateTestSuccessProbability(totalDice, threshold);

  const filteredSections = useMemo(() => {
    const q = ruleSearch.trim().toLowerCase();
    return RULE_SECTIONS.filter((sec) => {
      if (activeSectionId !== 'all' && sec.id !== activeSectionId) return false;
      if (!q) return true;
      const hay = `${sec.title} ${sec.subtitle} ${sec.blocks
        .map((b) => `${b.heading} ${b.summary ?? ''} ${b.bullets.join(' ')} ${b.callout ?? ''}`)
        .join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [activeSectionId, ruleSearch]);

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    return GLOSSARY_NL.filter(
      (g) => !q || g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q)
    );
  }, [glossarySearch]);

  const campaignRules = (index?.byCategory.rules ?? []).filter((r) =>
    houseFilter === 'all' ? true : r.frontmatter.category === houseFilter
  );

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-brand">
            Geïntegreerd Handboek &amp; AI-kennisbank
          </div>
          <h1 className="font-display text-3xl font-semibold text-ink">
            Spelregels &amp; Huisregels
          </h1>
          <p className="text-sm text-ink-muted mt-1 max-w-2xl">
            De volledige Nederlandse <em>Hero Kids</em> kernregels direct ingebouwd in de app —
            inclusief interactieve bekwaamheidstoets-calculator, woordenlijst en jouw eigen
            huisregels voor de AI Schrijfkamer.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreateModal('rules')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep shrink-0"
        >
          <Plus className="w-4 h-4" /> Nieuwe Huisregel
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'handboek', label: 'Officiële Spelregels', Icon: BookOpen },
          { key: 'calculator', label: 'Bekwaamheidstoets-calculator', Icon: Calculator },
          { key: 'woordenlijst', label: `Woordenlijst (${GLOSSARY_NL.length})`, Icon: ScrollText },
          { key: 'huisregels', label: `Mijn Huisregels (${index?.byCategory.rules.length ?? 0})`, Icon: Sparkles },
        ].map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key as RulesTab)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
              tab === key
                ? 'bg-cream border-emerald-brand/45 text-emerald-brand shadow-xs'
                : 'bg-linen/60 border-sand text-ink-muted hover:text-ink'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Handboek */}
      {tab === 'handboek' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-sand bg-cream p-3.5 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-ink-soft absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={ruleSearch}
                onChange={(e) => setRuleSearch(e.target.value)}
                placeholder="Zoek in de spelregels (bijv. initiatief, dekking, 4-dobbelstenen, toverdrank)..."
                className="w-full rounded-xl border border-sand bg-parchment/60 pl-9 pr-3 py-2 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-emerald-brand/35"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveSectionId('all')}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold border ${
                  activeSectionId === 'all'
                    ? 'bg-ink text-white border-ink'
                    : 'bg-parchment text-ink-muted border-sand hover:text-ink'
                }`}
              >
                Alle onderwerpen
              </button>
              {RULE_SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSectionId(s.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold border ${
                    activeSectionId === s.id
                      ? 'bg-emerald-brand text-white border-emerald-brand'
                      : 'bg-parchment text-ink-muted border-sand hover:border-emerald-brand/40'
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            {filteredSections.map((section) => (
              <section
                key={section.id}
                className="rounded-2xl border border-sand bg-cream overflow-hidden shadow-xs"
              >
                <div className="px-5 py-4 border-b border-sand/80 bg-linen/50">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    {section.title}
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">{section.subtitle}</p>
                </div>
                <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {section.blocks.map((block) => (
                    <div
                      key={block.heading}
                      className="rounded-xl border border-sand/80 bg-parchment/45 p-4 space-y-2.5"
                    >
                      <h3 className="font-display text-base font-semibold text-ink">
                        {block.heading}
                      </h3>
                      {block.summary && (
                        <p className="text-xs font-semibold text-emerald-brand">
                          {block.summary}
                        </p>
                      )}
                      <ul className="space-y-1.5 text-xs text-ink-muted leading-relaxed list-disc pl-4">
                        {block.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                      {block.callout && (
                        <div className="rounded-lg border-l-3 border-amber-brand bg-amber-soft/50 px-3 py-2 text-[11px] font-medium text-amber-deep">
                          {block.callout}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Bekwaamheidstoets Calculator */}
      {tab === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-sand bg-cream p-5 space-y-5 shadow-xs">
            <div className="flex items-center gap-2">
              <Dices className="w-5 h-5 text-amber-brand" />
              <h2 className="font-display text-xl font-semibold text-ink">
                Bekwaamheidstoets-calculator
              </h2>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                Karakteristiek (Poel)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Kracht', 'Behendigheid', 'Intelligentie'] as SkillPool[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setCalcPool(p)}
                    className={`rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                      calcPool === p
                        ? 'bg-amber-soft border-amber-brand/45 text-amber-deep'
                        : 'bg-parchment border-sand text-ink-muted'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-ink-soft">
                {calcPool === 'Kracht'
                  ? 'Gebruikt de Handwapen-poel.'
                  : calcPool === 'Behendigheid'
                    ? 'Gebruikt de Afstands-poel.'
                    : 'Gebruikt de Magie-poel.'}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                Dobbelstenen in deze poel: <span className="font-mono text-ink">{poolDice} d6</span>
              </label>
              <input
                type="range"
                min={0}
                max={4}
                value={poolDice}
                onChange={(e) => setPoolDice(Number(e.target.value))}
                className="w-full accent-[#b86b1f]"
              />
              <div className="flex justify-between text-[10px] font-mono text-ink-soft">
                <span>0</span><span>1</span><span>2</span><span>3</span><span>4</span>
              </div>
            </div>

            <label className="flex items-center gap-2.5 rounded-xl border border-sand bg-parchment/60 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={hasBonus}
                onChange={(e) => setHasBonus(e.target.checked)}
                className="h-4 w-4 accent-[#267354]"
              />
              <div className="text-xs">
                <div className="font-semibold text-ink">Passende Vaardigheid of Bezitting (+1 d6)</div>
                <div className="text-ink-muted">Bijv. Touw, Spoorzoeken, Sluipen of Overtuigen.</div>
              </div>
            </label>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                Moeilijkheidsgraad (Drempel)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTY_THRESHOLDS.map((d) => (
                  <button
                    key={d.target}
                    type="button"
                    onClick={() => setThreshold(d.target)}
                    className={`rounded-xl border p-2.5 text-center transition-colors ${
                      threshold === d.target
                        ? 'bg-emerald-soft border-emerald-brand/45 text-emerald-brand'
                        : 'bg-parchment border-sand text-ink-muted'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase">{d.label}</div>
                    <div className="font-display text-lg font-bold">{d.target}+</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Result Card */}
            <div className="rounded-2xl border border-amber-brand/35 bg-amber-soft/45 p-4 text-center space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-deep">
                Totale worp: 1 basis + {poolDice} poel + {hasBonus ? '1 bonus' : '0 bonus'}
              </div>
              <div className="font-display text-4xl font-bold text-ink">
                {totalDice} d6 <span className="text-lg font-normal text-ink-muted">tegen {threshold}+</span>
              </div>
              <div className="text-sm font-bold text-emerald-brand">
                Slaagkans: {successPct}%
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-sand bg-cream p-5 space-y-3">
              <h3 className="font-display text-lg font-semibold text-ink">
                De 10 Officiële Vaardigheden
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {OFFICIAL_SKILLS.map((skill) => {
                  const active = skill.pool === calcPool;
                  return (
                    <div
                      key={skill.name}
                      className={`rounded-xl border p-3 text-xs transition-colors ${
                        active
                          ? 'border-amber-brand/45 bg-amber-soft/30'
                          : 'border-sand/70 bg-parchment/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-ink">{skill.name}</span>
                        <span className="rounded-full bg-white border border-sand px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                          {skill.pool}
                        </span>
                      </div>
                      <p className="text-ink-muted mt-1 leading-snug">{skill.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-sand bg-cream p-5 space-y-3">
              <h3 className="font-display text-lg font-semibold text-ink">
                De 5 Officiële Bezittingen
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {OFFICIAL_INVENTORY.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-xl border border-sand/70 bg-parchment/50 p-3 text-xs"
                  >
                    <div className="font-bold text-ink">{item.name}</div>
                    <p className="text-ink-muted mt-0.5 leading-snug">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Woordenlijst */}
      {tab === 'woordenlijst' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={glossarySearch}
              onChange={(e) => setGlossarySearch(e.target.value)}
              placeholder="Filter woordenlijst op term of uitleg..."
              className="w-full rounded-2xl border border-sand bg-cream pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-emerald-brand/35"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredGlossary.map((entry) => (
              <div
                key={entry.term}
                className="rounded-2xl border border-sand bg-cream p-4 space-y-1"
              >
                <h3 className="font-display text-base font-semibold text-amber-deep">
                  {entry.term}
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">{entry.definition}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Mijn Huisregels (./campaign/rules/) */}
      {tab === 'huisregels' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {[
              { key: 'all', label: 'Alle bestanden' },
              { key: 'core', label: 'Kernoverzicht' },
              { key: 'house-rule', label: 'Huisregels (AI-context)' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setHouseFilter(item.key as 'all' | 'core' | 'house-rule')}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                  houseFilter === item.key
                    ? 'bg-cream border-amber-brand/40 text-amber-deep shadow-xs'
                    : 'bg-linen/60 border-sand text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {loading && !index ? (
            <div className="h-32 rounded-2xl bg-linen animate-pulse" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaignRules.map((rule) => {
                const isHouse = rule.frontmatter.category === 'house-rule';
                const tags = Array.isArray(rule.frontmatter.tags) ? rule.frontmatter.tags : [];
                return (
                  <Link
                    key={rule.slug}
                    href={`/editor/rules/${rule.slug}`}
                    className="group rounded-2xl border border-sand bg-cream p-5 hover:border-amber-brand/45 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            isHouse
                              ? 'bg-amber-soft text-amber-deep'
                              : 'bg-emerald-soft text-emerald-brand'
                          }`}
                        >
                          {isHouse ? <Sparkles className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />}
                          {isHouse ? 'Huisregel · AI-context' : 'Kernoverzicht'}
                        </span>
                        <span className="text-[11px] font-mono text-ink-soft">{rule.slug}.md</span>
                      </div>
                      <h2 className="font-display text-xl font-semibold text-ink group-hover:text-amber-deep">
                        {rule.displayTitle}
                      </h2>
                      <p className="text-xs text-ink-muted line-clamp-3 leading-relaxed">
                        {rule.content.replace(/[#>*_`]/g, '').trim().slice(0, 180)}...
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-sand/60">
                      <div className="flex flex-wrap gap-1.5">
                        {tags.slice(0, 3).map((tag) => (
                          <span
                            key={String(tag)}
                            className="rounded-md bg-linen px-2 py-0.5 text-[10px] font-medium text-ink-muted"
                          >
                            #{String(tag)}
                          </span>
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-deep">
                        Bewerken <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

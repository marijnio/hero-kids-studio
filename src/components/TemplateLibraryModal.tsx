'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Check, Loader2, Plus, Search, X } from 'lucide-react';
import {
  ADVENTURE_TEMPLATES,
  HERO_TEMPLATES,
  MONSTER_TEMPLATES,
} from '@/lib/rules/catalog-nl';
import { worldFetch } from '@/lib/world-fetch';
import { useCampaign } from './CampaignProvider';
import { DicePoolStrip } from './DicePoolStrip';

interface TemplateLibraryModalProps {
  open: boolean;
  mode: 'heroes' | 'creatures' | 'sessions';
  onClose: () => void;
}

export function TemplateLibraryModal({ open, mode, onClose }: TemplateLibraryModalProps) {
  const { index, refresh, showToast } = useCampaign();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('Alle');
  const [importingSlug, setImportingSlug] = useState<string | null>(null);
  const [importedSlugs, setImportedSlugs] = useState<string[]>([]);

  const existingSlugs = useMemo(
    () => new Set((index?.byCategory[mode] ?? []).map((d) => d.slug)),
    [index, mode]
  );

  const filteredHeroes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return HERO_TEMPLATES.filter((h) => {
      if (groupFilter !== 'Alle' && h.archetype !== groupFilter) return false;
      if (!q) return true;
      return `${h.name} ${h.archetype} ${h.special_move} ${h.bonus_ability}`
        .toLowerCase()
        .includes(q);
    });
  }, [search, groupFilter]);

  const filteredMonsters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MONSTER_TEMPLATES.filter((m) => {
      if (groupFilter !== 'Alle' && m.group !== groupFilter) return false;
      if (!q) return true;
      return `${m.name} ${m.group} ${m.tier} ${m.special_move} ${m.bonus_ability}`
        .toLowerCase()
        .includes(q);
    });
  }, [search, groupFilter]);

  if (!open) return null;

  const importHero = async (hero: (typeof HERO_TEMPLATES)[number]) => {
    setImportingSlug(hero.slug);
    try {
      const content = `# ${hero.name}\n\n${hero.description}\n\n## Normale Aanval\n${hero.normal_attack}\n\n## Speciale Actie\n${hero.special_move}\n\n## Bonus Vermogen\n${hero.bonus_ability}\n`;
      const res = await worldFetch('/api/docs/heroes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: hero.name,
          slug: hero.slug,
          frontmatter: {
            name: hero.name,
            type: 'hero',
            melee: hero.melee,
            ranged: hero.ranged,
            magic: hero.magic,
            armor: hero.armor,
            health: hero.health,
            normal_attack: hero.normal_attack,
            special_move: hero.special_move,
            bonus_ability: hero.bonus_ability,
            skills: hero.skills,
            inventory: hero.inventory,
            special_traits: hero.special_traits,
            has_3d_mini: false,
            image: '',
            tags: hero.tags,
          },
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Importeren mislukt.');
      setImportedSlugs((prev) => [...prev, hero.slug]);
      await refresh();
      showToast(`Held toegevoegd: ${hero.name}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Importeren mislukt.', 'error');
    } finally {
      setImportingSlug(null);
    }
  };

  const importMonster = async (monster: (typeof MONSTER_TEMPLATES)[number]) => {
    setImportingSlug(monster.slug);
    try {
      const content = `# ${monster.name}\n\n${monster.notes}\n\n## Normale Aanval\n${monster.normal_attack}\n\n## Speciale Actie\n${monster.special_move}\n\n## Bonus Vermogen\n${monster.bonus_ability}\n`;
      const res = await worldFetch('/api/docs/creatures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: monster.name,
          slug: monster.slug,
          frontmatter: {
            name: monster.name,
            type: 'creature',
            melee: monster.melee,
            ranged: monster.ranged,
            magic: monster.magic,
            armor: monster.armor,
            health: monster.health,
            normal_attack: monster.normal_attack,
            special_move: monster.special_move,
            bonus_ability: monster.bonus_ability,
            skills: [],
            inventory: [],
            special_traits: monster.special_traits,
            has_3d_mini: false,
            image: '',
            tags: monster.tags,
          },
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Importeren mislukt.');
      setImportedSlugs((prev) => [...prev, monster.slug]);
      await refresh();
      showToast(`Monster toegevoegd: ${monster.name}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Importeren mislukt.', 'error');
    } finally {
      setImportingSlug(null);
    }
  };

  const importAdventure = async (adv: (typeof ADVENTURE_TEMPLATES)[number]) => {
    setImportingSlug(adv.slug);
    try {
      const res = await worldFetch('/api/docs/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: adv.title,
          slug: adv.slug,
          frontmatter: {
            title: adv.title,
            status: 'planned',
            featured_entities: adv.featured_entities,
            tags: adv.tags,
          },
          content: adv.content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Importeren mislukt.');
      setImportedSlugs((prev) => [...prev, adv.slug]);
      await refresh();
      showToast(`Avontuur geïmporteerd: ${adv.title}`);
      onClose();
      router.push(`/editor/sessions/${data.doc.slug}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Importeren mislukt.', 'error');
    } finally {
      setImportingSlug(null);
    }
  };

  const heading =
    mode === 'heroes'
      ? 'Officiële Hero Kids Heldenbibliotheek (10)'
      : mode === 'creatures'
        ? 'Officiële Monster Cards I & Kelder-monsters (18)'
        : 'Officiële Hero Kids Avonturen';

  const groupChoices =
    mode === 'heroes'
      ? ['Alle', 'Krijger', 'Jager', 'Tovenaar', 'Bruut', 'Dief', 'Genezer', 'Ridder']
      : mode === 'creatures'
        ? ['Alle', 'Ongedierte', 'Piraten', 'Skeletten']
        : [];

  return (
    <div
      className="no-print fixed inset-0 z-[75] flex items-center justify-center bg-ink/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl max-h-[86vh] rounded-2xl border border-sand bg-cream shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-sand bg-linen/70">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-brand" />
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">{heading}</h2>
              <p className="text-[11px] text-ink-muted">
                Voeg met één klik officiële kaarten uit de Nederlandse PDF&apos;s toe aan je ./campaign/ map.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-sand/60"
            aria-label="Sluit bibliotheek"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode !== 'sessions' && (
          <div className="px-5 py-3 border-b border-sand/70 bg-parchment/60 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-ink-soft absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Zoek op naam, type of aanval..."
                className="w-full rounded-xl border border-sand bg-white pl-9 pr-3 py-1.5 text-xs text-ink"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {groupChoices.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroupFilter(g)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                    groupFilter === g
                      ? 'bg-amber-brand text-white border-amber-brand'
                      : 'bg-cream text-ink-muted border-sand hover:text-ink'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {mode === 'heroes' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredHeroes.map((hero) => {
                const done = existingSlugs.has(hero.slug) || importedSlugs.includes(hero.slug);
                return (
                  <div
                    key={hero.slug}
                    className="rounded-2xl border border-sand bg-white p-4 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-semibold text-ink">
                            {hero.name}
                          </h3>
                          <span className="text-[10px] font-bold uppercase text-indigo-brand">
                            {hero.archetype} · 4/4 pt
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={done || importingSlug === hero.slug}
                          onClick={() => importHero(hero)}
                          className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold shrink-0 transition-colors ${
                            done
                              ? 'bg-emerald-soft text-emerald-brand border border-emerald-brand/25'
                              : 'bg-amber-brand text-white hover:bg-amber-deep disabled:opacity-60'
                          }`}
                        >
                          {importingSlug === hero.slug ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : done ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                          {done ? 'Toegevoegd' : 'Toevoegen'}
                        </button>
                      </div>
                      <DicePoolStrip
                        compact
                        melee={hero.melee}
                        ranged={hero.ranged}
                        magic={hero.magic}
                        armor={hero.armor}
                        health={hero.health}
                      />
                      <div className="text-[11px] text-ink-muted space-y-1 leading-snug">
                        <p><strong className="text-ink">Normaal:</strong> {hero.normal_attack}</p>
                        <p><strong className="text-ink">Speciaal:</strong> {hero.special_move}</p>
                        <p><strong className="text-ink">Bonus:</strong> {hero.bonus_ability}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {mode === 'creatures' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredMonsters.map((m) => {
                const done = existingSlugs.has(m.slug) || importedSlugs.includes(m.slug);
                return (
                  <div
                    key={m.slug}
                    className="rounded-2xl border border-sand bg-white p-4 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-semibold text-ink">
                            {m.name}
                          </h3>
                          <span className="text-[10px] font-bold uppercase text-crimson-brand">
                            {m.group} · {m.tier}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={done || importingSlug === m.slug}
                          onClick={() => importMonster(m)}
                          className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold shrink-0 transition-colors ${
                            done
                              ? 'bg-emerald-soft text-emerald-brand border border-emerald-brand/25'
                              : 'bg-amber-brand text-white hover:bg-amber-deep disabled:opacity-60'
                          }`}
                        >
                          {importingSlug === m.slug ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : done ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                          {done ? 'Toegevoegd' : 'Toevoegen'}
                        </button>
                      </div>
                      <DicePoolStrip
                        compact
                        melee={m.melee}
                        ranged={m.ranged}
                        magic={m.magic}
                        armor={m.armor}
                        health={m.health}
                      />
                      <div className="text-[11px] text-ink-muted space-y-1 leading-snug">
                        <p><strong className="text-ink">Normaal:</strong> {m.normal_attack}</p>
                        <p><strong className="text-ink">Speciaal:</strong> {m.special_move}</p>
                        <p><strong className="text-ink">Bonus:</strong> {m.bonus_ability}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {mode === 'sessions' && (
            <div className="space-y-4">
              {ADVENTURE_TEMPLATES.map((adv) => {
                const done = existingSlugs.has(adv.slug) || importedSlugs.includes(adv.slug);
                return (
                  <div
                    key={adv.slug}
                    className="rounded-2xl border border-sand bg-white p-5 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-brand">
                          Officieel Introductie-avontuur · {adv.encounters} ontmoetingen · {adv.duration}
                        </span>
                        <h3 className="font-display text-2xl font-semibold text-ink">
                          {adv.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        disabled={importingSlug === adv.slug}
                        onClick={() => importAdventure(adv)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-xs font-semibold text-white hover:bg-amber-deep disabled:opacity-60 shrink-0"
                      >
                        {importingSlug === adv.slug ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                        {done ? 'Nogmaals importeren' : 'Importeer als Sessie'}
                      </button>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      Compleet Nederlands avontuur in <strong>Rivenshore (herberg De Blok en Takel)</strong> met
                      alle 5 ontmoetingen, voorleesteksten, bekwaamheidstoetsen, en monsterschaling voor 1–4 helden.
                      Tip: importeer ook <strong>Grote Rat</strong> en <strong>Koning Rat</strong> in de Monsters-kluis
                      zodat de wiki-links en het 1-pagina sessieblad meteen compleet zijn!
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

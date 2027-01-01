'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus, X, Box, Scale, ZoomIn } from 'lucide-react';
import { CATEGORY_SINGULAR, type DocCategory } from '@/lib/campaign/paths';
import { calculateHeroDiceBudget, type CampaignDoc } from '@/lib/campaign/types';
import {
  OFFICIAL_INVENTORY,
  OFFICIAL_SKILLS,
  OFFICIAL_SPECIAL_TRAITS,
} from '@/lib/rules/hero-kids-nl';
import { EntityArtActions } from './EntityArtActions';
import { ImageLightbox } from './ImageLightbox';

interface FrontmatterPanelProps {
  category: DocCategory;
  slug: string;
  frontmatter: Record<string, unknown>;
  markdown: string;
  allDocs: CampaignDoc[];
  onChange: (next: Record<string, unknown>) => void;
}

function Stepper({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="rounded-xl border border-sand bg-parchment/70 px-2.5 py-2 flex flex-col gap-1.5 min-w-[96px] flex-1">
      <span className="text-[11px] font-bold uppercase tracking-wide text-ink-muted leading-none">
        {label}
      </span>
      <div className="flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 1))}
          className="h-6 w-6 shrink-0 rounded-lg border border-sand bg-cream flex items-center justify-center text-ink hover:bg-linen"
          aria-label={`Verlaag ${label}`}
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="w-6 text-center text-sm font-bold font-mono text-ink">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(10, value + 1))}
          className="h-6 w-6 shrink-0 rounded-lg border border-sand bg-cream flex items-center justify-center text-ink hover:bg-linen"
          aria-label={`Verhoog ${label}`}
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

export function FrontmatterPanel({
  category,
  slug,
  frontmatter,
  markdown,
  allDocs,
  onChange,
}: FrontmatterPanelProps) {
  const [open, setOpen] = useState(true);
  const [tagInput, setTagInput] = useState('');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const update = (key: string, value: unknown) => {
    onChange({ ...frontmatter, [key]: value });
  };

  const tags = Array.isArray(frontmatter.tags) ? frontmatter.tags.map(String) : [];
  const skills = Array.isArray(frontmatter.skills) ? frontmatter.skills.map(String) : [];
  const inventory = Array.isArray(frontmatter.inventory) ? frontmatter.inventory.map(String) : [];
  const specialTraits = Array.isArray(frontmatter.special_traits)
    ? frontmatter.special_traits.map(String)
    : [];

  const toggleArrayValue = (key: string, list: string[], val: string) => {
    if (list.includes(val)) {
      update(key, list.filter((x) => x !== val));
    } else {
      update(key, [...list, val]);
    }
  };

  const addTag = () => {
    const cleaned = tagInput.trim().toLowerCase().replace(/^#/, '');
    if (!cleaned || tags.includes(cleaned)) {
      setTagInput('');
      return;
    }
    update('tags', [...tags, cleaned]);
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    update('tags', tags.filter((t) => t !== tag));
  };

  const entityChoices = allDocs.filter(
    (d) =>
      d.category === 'heroes' ||
      d.category === 'npcs' ||
      d.category === 'creatures' ||
      d.category === 'items'
  );
  const featured = Array.isArray(frontmatter.featured_entities)
    ? frontmatter.featured_entities.map(String)
    : [];

  const isEntity =
    category === 'heroes' ||
    category === 'creatures' ||
    category === 'npcs' ||
    category === 'items';
  const hasStats = category === 'heroes' || category === 'creatures';
  const titleKey = category === 'sessions' || category === 'rules' ? 'title' : 'name';
  const imgUrl = typeof frontmatter.image === 'string' ? frontmatter.image : '';

  const diceBudget =
    category === 'heroes'
      ? calculateHeroDiceBudget({
          melee: Number(frontmatter.melee ?? 0),
          ranged: Number(frontmatter.ranged ?? 0),
          magic: Number(frontmatter.magic ?? 0),
          armor: Number(frontmatter.armor ?? 0),
        })
      : null;

  return (
    <div className="rounded-2xl border border-sand bg-cream overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-linen/55 hover:bg-linen transition-colors text-left"
      >
        <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
          Eigenschappen &amp; YAML-frontmatter
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-ink-muted" />
        ) : (
          <ChevronDown className="w-4 h-4 text-ink-muted" />
        )}
      </button>

      {open && (
        <div className="p-4 space-y-4 border-t border-sand/70">
          <div className="flex flex-col md:flex-row gap-4">
            {isEntity && (
              <div className="flex flex-row md:flex-col items-center gap-3 md:w-36 shrink-0">
                <div className="h-24 w-24 md:h-32 md:w-32 rounded-xl border border-sand bg-white p-2 flex items-center justify-center overflow-hidden">
                  {imgUrl ? (
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label={`Bekijk afbeelding van ${String(frontmatter[titleKey] || slug)} groter`}
                      className="group relative h-full w-full flex items-center justify-center cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-brand/50 rounded-lg"
                    >
                      <img
                        src={imgUrl}
                        alt={String(frontmatter[titleKey] || slug)}
                        className="max-h-full max-w-full object-contain group-hover:scale-[1.04] transition-transform duration-200"
                      />
                      <span className="pointer-events-none absolute bottom-0.5 right-0.5 inline-flex items-center justify-center h-6 w-6 rounded-full bg-ink/75 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-xs">
                        <ZoomIn className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-ink-soft text-center">Geen illustratie</span>
                  )}
                </div>
                <EntityArtActions
                  compact
                  category={category}
                  slug={slug}
                  name={String(frontmatter[titleKey] || slug)}
                  description={markdown}
                  onImageUpdated={(url) => update('image', url)}
                />
              </div>
            )}

            <div className="flex-1 space-y-3 min-w-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                    {titleKey === 'title' ? 'Titel' : 'Naam'}
                  </label>
                  <input
                    type="text"
                    value={String(frontmatter[titleKey] ?? '')}
                    onChange={(e) => update(titleKey, e.target.value)}
                    className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
                  />
                </div>

                {category === 'rules' && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                      Regeltype
                    </label>
                    <select
                      value={String(frontmatter.category ?? 'house-rule')}
                      onChange={(e) => update('category', e.target.value)}
                      className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
                    >
                      <option value="core">Kernoverzicht</option>
                      <option value="house-rule">Huisregel (AI-context)</option>
                    </select>
                  </div>
                )}

                {category === 'sessions' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                        Sessie #
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={Number(frontmatter.session_number ?? 1)}
                        onChange={(e) => update('session_number', Math.max(1, Number(e.target.value) || 1))}
                        className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm font-mono text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                        Status
                      </label>
                      <select
                        value={String(frontmatter.status ?? 'planned')}
                        onChange={(e) => update('status', e.target.value)}
                        className="w-full rounded-xl border border-sand bg-white px-2.5 py-1.5 text-sm text-ink"
                      >
                        <option value="planned">Gepland</option>
                        <option value="played">Gespeeld</option>
                      </select>
                    </div>
                  </div>
                )}

                {category === 'items' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                        Type
                      </label>
                      <select
                        value={String(frontmatter.item_kind ?? 'voorwerp')}
                        onChange={(e) => update('item_kind', e.target.value)}
                        className="w-full rounded-xl border border-sand bg-white px-2.5 py-1.5 text-sm text-ink"
                      >
                        <option value="uitrusting">Uitrusting</option>
                        <option value="voorwerp">Voorwerp (1×)</option>
                        <option value="voordeel">Voordeel (gunst)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                        Gebruik
                      </label>
                      <input
                        type="text"
                        value={String(frontmatter.uses ?? '')}
                        onChange={(e) => update('uses', e.target.value)}
                        placeholder="bijv. 1 gebruik"
                        className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                      />
                    </div>
                  </div>
                )}

                {category === 'npcs' && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                      Rol
                    </label>
                    <input
                      type="text"
                      value={String(frontmatter.role ?? '')}
                      onChange={(e) => update('role', e.target.value)}
                      placeholder="bijv. Koopman, Dorpsoudste"
                      className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                    />
                  </div>
                )}

                {isEntity && (category === 'heroes' || category === 'creatures' || category === 'npcs') && (
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => update('has_3d_mini', !Boolean(frontmatter.has_3d_mini))}
                      className={`w-full inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        frontmatter.has_3d_mini
                          ? 'bg-emerald-soft border-emerald-brand/35 text-emerald-brand'
                          : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Box className="w-3.5 h-3.5" />
                      {frontmatter.has_3d_mini ? '3D-miniatuur in bezit ✓' : 'Geen 3D-mini (Papieren mini)'}
                    </button>
                  </div>
                )}
              </div>

              {category === 'sessions' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                    Datum
                  </label>
                  <input
                    type="date"
                    value={String(frontmatter.date ?? '')}
                    onChange={(e) => update('date', e.target.value)}
                    className="rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                  />
                </div>
              )}

              {category === 'npcs' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                    Houding
                  </label>
                  <input
                    type="text"
                    value={String(frontmatter.attitude ?? '')}
                    onChange={(e) => update('attitude', e.target.value)}
                    placeholder="bijv. Vriendelijk, Voorzichtig, Ondeugend"
                    className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                  />
                </div>
              )}

              {category === 'items' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                    Effect
                  </label>
                  <input
                    type="text"
                    value={String(frontmatter.effect ?? '')}
                    onChange={(e) => update('effect', e.target.value)}
                    placeholder="Kort effect in 1 zin..."
                    className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                  />
                </div>
              )}

              {hasStats && (
                <>
                  <div className="flex flex-wrap gap-2">
                    <Stepper
                      label="Handwapen"
                      value={Number(frontmatter.melee ?? 0)}
                      onChange={(v) => update('melee', v)}
                    />
                    <Stepper
                      label="Afstand"
                      value={Number(frontmatter.ranged ?? 0)}
                      onChange={(v) => update('ranged', v)}
                    />
                    <Stepper
                      label="Magie"
                      value={Number(frontmatter.magic ?? 0)}
                      onChange={(v) => update('magic', v)}
                    />
                    <Stepper
                      label="Verdediging"
                      value={Number(frontmatter.armor ?? 0)}
                      onChange={(v) => update('armor', v)}
                    />
                    <Stepper
                      label="Levenskracht"
                      value={Number(frontmatter.health ?? 1)}
                      onChange={(v) => update('health', Math.max(1, v))}
                    />
                  </div>

                  {/* Live 4-Dobbelstenen-Methode Indicator */}
                  {diceBudget && (
                    <div
                      className={`rounded-xl border px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2 ${
                        diceBudget.status === 'balanced'
                          ? 'bg-emerald-soft/65 border-emerald-brand/30 text-emerald-brand'
                          : diceBudget.status === 'under'
                            ? 'bg-indigo-soft/65 border-indigo-brand/30 text-indigo-brand'
                            : 'bg-amber-soft/75 border-amber-brand/35 text-amber-deep'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Scale className="w-3.5 h-3.5" />
                        4-Dobbelstenen-Methode: {diceBudget.spent} / {diceBudget.budget} pt
                      </span>
                      <span className="text-[11px] opacity-90">
                        {diceBudget.status === 'balanced'
                          ? 'Officieel in balans!'
                          : diceBudget.status === 'under'
                            ? `Nog ${diceBudget.budget - diceBudget.spent} pt over`
                            : 'Huisregel / extra sterk (1e Afstand of Magie kost 2 pt)'}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                        Normale Aanval
                      </label>
                      <input
                        type="text"
                        value={String(frontmatter.normal_attack ?? '')}
                        onChange={(e) => update('normal_attack', e.target.value)}
                        placeholder="bijv. Snijdende Slag: Handwapen-aanval op een aangrenzend doel."
                        className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                        Speciale Actie
                      </label>
                      <input
                        type="text"
                        value={String(frontmatter.special_move ?? '')}
                        onChange={(e) => update('special_move', e.target.value)}
                        placeholder="Unieke speciale aanval of actie..."
                        className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                        Bonus Vermogen (passief)
                      </label>
                      <input
                        type="text"
                        value={String(frontmatter.bonus_ability ?? '')}
                        onChange={(e) => update('bonus_ability', e.target.value)}
                        placeholder="bijv. Samenwerking: +1 extra d6 tegen een doel dat bezig is."
                        className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                      />
                    </div>
                  </div>

                  {/* Vaardigheden */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
                      Vaardigheden (+1 d6 bij passende toets)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {OFFICIAL_SKILLS.map((sk) => {
                        const active = skills.includes(sk.name);
                        return (
                          <button
                            key={sk.name}
                            type="button"
                            onClick={() => toggleArrayValue('skills', skills, sk.name)}
                            title={`${sk.pool}: ${sk.description}`}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition-colors ${
                              active
                                ? 'bg-indigo-brand border-indigo-brand text-white'
                                : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                            }`}
                          >
                            {sk.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bezittingen (vooral voor Helden) */}
                  {category === 'heroes' && (
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
                        Bezittingen ({inventory.length})
                      </label>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {inventory.map((item, idx) => (
                          <span
                            key={`${item}-${idx}`}
                            className="inline-flex items-center gap-1 rounded-full bg-amber-soft border border-amber-brand/30 px-2.5 py-0.5 text-xs font-medium text-amber-deep"
                          >
                            {item}
                            <button
                              type="button"
                              onClick={() =>
                                update(
                                  'inventory',
                                  inventory.filter((_, i) => i !== idx)
                                )
                              }
                              className="hover:text-crimson-brand"
                              aria-label={`Verwijder ${item}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {OFFICIAL_INVENTORY.map((inv) => (
                          <button
                            key={inv.name}
                            type="button"
                            onClick={() => update('inventory', [...inventory, inv.name])}
                            title={inv.description}
                            className="rounded-full border border-dashed border-sand-strong bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink-muted hover:border-amber-brand hover:text-amber-deep"
                          >
                            + {inv.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Unieke eigenschappen */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
                      Unieke Eigenschappen
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {OFFICIAL_SPECIAL_TRAITS.map((tr) => {
                        const active = specialTraits.includes(tr.name);
                        return (
                          <button
                            key={tr.name}
                            type="button"
                            onClick={() => toggleArrayValue('special_traits', specialTraits, tr.name)}
                            title={tr.description}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition-colors ${
                              active
                                ? 'bg-emerald-brand border-emerald-brand text-white'
                                : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                            }`}
                          >
                            {tr.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Session Featured Entities Picker */}
              {category === 'sessions' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
                    Gekoppelde onderdelen (verschijnen op het 1-pagina sessieblad)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {entityChoices.map((ent) => {
                      const active = featured.includes(ent.slug);
                      return (
                        <button
                          key={ent.slug}
                          type="button"
                          onClick={() => toggleArrayValue('featured_entities', featured, ent.slug)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                            active
                              ? 'bg-amber-brand border-amber-brand text-white'
                              : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                          }`}
                        >
                          {ent.displayTitle}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tag Pills */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                  Tags
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full bg-linen border border-sand px-2.5 py-0.5 text-xs font-medium text-ink"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="text-ink-soft hover:text-crimson-brand"
                        aria-label={`Verwijder tag ${tag}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    onBlur={addTag}
                    placeholder="+ Tag toevoegen"
                    className="w-32 rounded-full border border-dashed border-sand-strong bg-transparent px-2.5 py-0.5 text-xs text-ink placeholder:text-ink-soft focus:outline-none focus:border-amber-brand"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {lightboxOpen && imgUrl && (
        <ImageLightbox
          src={imgUrl}
          alt={String(frontmatter[titleKey] || slug)}
          title={String(frontmatter[titleKey] || slug)}
          subtitle={CATEGORY_SINGULAR[category]}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}

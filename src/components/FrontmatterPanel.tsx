'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus, X, Box } from 'lucide-react';
import type { DocCategory } from '@/lib/campaign/paths';
import type { CampaignDoc } from '@/lib/campaign/types';
import { EntityArtActions } from './EntityArtActions';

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
          aria-label={`Decrease ${label}`}
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="w-6 text-center text-sm font-bold font-mono text-ink">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(10, value + 1))}
          className="h-6 w-6 shrink-0 rounded-lg border border-sand bg-cream flex items-center justify-center text-ink hover:bg-linen"
          aria-label={`Increase ${label}`}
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

  const update = (key: string, value: unknown) => {
    onChange({ ...frontmatter, [key]: value });
  };

  const tags = Array.isArray(frontmatter.tags) ? frontmatter.tags.map(String) : [];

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
    (d) => d.category === 'heroes' || d.category === 'npcs' || d.category === 'creatures' || d.category === 'items'
  );
  const featured = Array.isArray(frontmatter.featured_entities)
    ? frontmatter.featured_entities.map(String)
    : [];

  const toggleFeatured = (entitySlug: string) => {
    if (featured.includes(entitySlug)) {
      update('featured_entities', featured.filter((s) => s !== entitySlug));
    } else {
      update('featured_entities', [...featured, entitySlug]);
    }
  };

  const isEntity =
    category === 'heroes' || category === 'creatures' || category === 'npcs' || category === 'items';
  const hasStats = category === 'heroes' || category === 'creatures';
  const titleKey = category === 'sessions' || category === 'rules' ? 'title' : 'name';
  const imgUrl = typeof frontmatter.image === 'string' ? frontmatter.image : '';

  return (
    <div className="rounded-2xl border border-sand bg-cream overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-linen/55 hover:bg-linen transition-colors text-left"
      >
        <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
          Properties &amp; YAML Frontmatter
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
            {/* Optional Artwork Thumbnail */}
            {isEntity && (
              <div className="flex flex-row md:flex-col items-center gap-3 md:w-36 shrink-0">
                <div className="h-24 w-24 md:h-32 md:w-32 rounded-xl border border-sand bg-white p-2 flex items-center justify-center overflow-hidden">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={String(frontmatter[titleKey] || slug)}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-[11px] text-ink-soft text-center">No artwork</span>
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

            {/* Fields */}
            <div className="flex-1 space-y-3 min-w-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                    {titleKey === 'title' ? 'Title' : 'Name'}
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
                      Rule Category
                    </label>
                    <select
                      value={String(frontmatter.category ?? 'house-rule')}
                      onChange={(e) => update('category', e.target.value)}
                      className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
                    >
                      <option value="core">Core Overview</option>
                      <option value="house-rule">House Rule (AI Context)</option>
                    </select>
                  </div>
                )}

                {category === 'sessions' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                        Session #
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
                        <option value="planned">Planned</option>
                        <option value="played">Played</option>
                      </select>
                    </div>
                  </div>
                )}

                {category === 'items' && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                      Uses
                    </label>
                    <input
                      type="text"
                      value={String(frontmatter.uses ?? '')}
                      onChange={(e) => update('uses', e.target.value)}
                      placeholder="e.g., 1 use, Once per encounter"
                      className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                    />
                  </div>
                )}

                {category === 'npcs' && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                      Role
                    </label>
                    <input
                      type="text"
                      value={String(frontmatter.role ?? '')}
                      onChange={(e) => update('role', e.target.value)}
                      placeholder="e.g., Merchant, Village Elder"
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
                      {frontmatter.has_3d_mini ? 'Own 3D Mini ✓' : 'No 3D Mini (Needs Standee)'}
                    </button>
                  </div>
                )}
              </div>

              {category === 'sessions' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                    Date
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
                    Attitude
                  </label>
                  <input
                    type="text"
                    value={String(frontmatter.attitude ?? '')}
                    onChange={(e) => update('attitude', e.target.value)}
                    placeholder="e.g., Friendly, Cautious, Mischievous"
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
                    placeholder="1-sentence mechanical effect..."
                    className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                  />
                </div>
              )}

              {hasStats && (
                <>
                  <div className="flex flex-wrap gap-2">
                    <Stepper
                      label="Melee"
                      value={Number(frontmatter.melee ?? 0)}
                      onChange={(v) => update('melee', v)}
                    />
                    <Stepper
                      label="Ranged"
                      value={Number(frontmatter.ranged ?? 0)}
                      onChange={(v) => update('ranged', v)}
                    />
                    <Stepper
                      label="Magic"
                      value={Number(frontmatter.magic ?? 0)}
                      onChange={(v) => update('magic', v)}
                    />
                    <Stepper
                      label="Armor"
                      value={Number(frontmatter.armor ?? 0)}
                      onChange={(v) => update('armor', v)}
                    />
                    <Stepper
                      label="Health"
                      value={Number(frontmatter.health ?? 1)}
                      onChange={(v) => update('health', Math.max(1, v))}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                      Special Move
                    </label>
                    <input
                      type="text"
                      value={String(frontmatter.special_move ?? '')}
                      onChange={(e) => update('special_move', e.target.value)}
                      placeholder="Signature Hero Kids special ability..."
                      className="w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-ink"
                    />
                  </div>
                </>
              )}

              {/* Session Featured Entities Picker */}
              {category === 'sessions' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
                    Featured Entities (pulled into One-Page Session Sheet)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {entityChoices.map((ent) => {
                      const active = featured.includes(ent.slug);
                      return (
                        <button
                          key={ent.slug}
                          type="button"
                          onClick={() => toggleFeatured(ent.slug)}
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
                        aria-label={`Remove tag ${tag}`}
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
                    placeholder="+ Add tag"
                    className="w-28 rounded-full border border-dashed border-sand-strong bg-transparent px-2.5 py-0.5 text-xs text-ink placeholder:text-ink-soft focus:outline-none focus:border-amber-brand"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

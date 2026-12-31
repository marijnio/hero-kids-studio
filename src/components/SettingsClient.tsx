'use client';

import React, { useState } from 'react';
import { Check, Palette, Save, Shield, Sparkles } from 'lucide-react';
import type { CampaignIndex } from '@/lib/campaign/types';
import { useCampaign } from './CampaignProvider';

const STYLE_PRESETS = [
  {
    label: 'Warm Watercolor & Ink',
    prompt:
      'warm watercolor and ink storybook illustration, clean white background, whimsical fantasy, crisp delicate dark brown ink linework, soft emerald and golden-amber washes',
  },
  {
    label: 'Cozy Gouache Picture Book',
    prompt:
      'cozy gouache children picture book illustration, clean white background, playful soft textures, rounded expressive silhouettes, warm lantern light',
  },
  {
    label: 'Hand-Inked Paper Craft',
    prompt:
      'hand-inked pen and colored pencil tabletop RPG illustration, clean white background, crisp outlines, vibrant storybook fantasy palette',
  },
];

function SettingsForm({ index }: { index: CampaignIndex }) {
  const { refresh, showToast } = useCampaign();
  const [title, setTitle] = useState(index.config.campaign_title);
  const [artPrompt, setArtPrompt] = useState(index.config.art_style_prompt);
  const [activeHeroes, setActiveHeroes] = useState<string[]>(index.config.active_heroes);
  const [saving, setSaving] = useState(false);

  const toggleHero = (slug: string) => {
    setActiveHeroes((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaign_title: title.trim() || 'Hero Kids Campaign',
          art_style_prompt: artPrompt.trim(),
          active_heroes: activeHeroes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save config.');
      await refresh();
      showToast('Saved ./campaign/config.yaml');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="rounded-2xl border border-sand bg-cream p-6 space-y-6">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5">
          Campaign Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
        />
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-amber-brand" />
          <label className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Locked Global Art Style Prompt
          </label>
        </div>
        <textarea
          rows={4}
          value={artPrompt}
          onChange={(e) => setArtPrompt(e.target.value)}
          className="w-full rounded-xl border border-sand bg-white p-3 text-sm text-ink leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
        />
        <div className="flex flex-wrap gap-2">
          <span className="text-[11px] font-semibold text-ink-soft self-center">Presets:</span>
          {STYLE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setArtPrompt(preset.prompt)}
              className="rounded-full border border-sand bg-parchment px-3 py-1 text-[11px] font-semibold text-ink-muted hover:border-amber-brand/45 hover:text-amber-deep"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-brand" />
          <label className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Active Party Heroes (injected into Story AI context &amp; Dashboard)
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {index.byCategory.heroes.map((hero) => {
            const active = activeHeroes.includes(hero.slug);
            return (
              <button
                key={hero.slug}
                type="button"
                onClick={() => toggleHero(hero.slug)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-indigo-soft border-indigo-brand/35 text-indigo-brand'
                    : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                }`}
              >
                {active && <Check className="w-3.5 h-3.5" />}
                {hero.displayTitle}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end pt-2 border-t border-sand/70">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-deep disabled:opacity-60 shadow-xs"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save config.yaml'}
        </button>
      </div>
    </form>
  );
}

export function SettingsClient() {
  const { index, aiStatus, loading } = useCampaign();

  return (
    <div className="max-w-4xl mx-auto px-5 md:px-8 py-7 space-y-6">
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-amber-brand">
          Global Configuration · ./campaign/config.yaml
        </div>
        <h1 className="font-display text-3xl font-semibold text-ink">Campaign Settings</h1>
        <p className="text-sm text-ink-muted mt-1">
          Lock your campaign&apos;s visual identity so every generated hero, NPC, creature, and
          item shares one cohesive illustration style.
        </p>
      </div>

      {loading || !index ? (
        <div className="h-64 rounded-2xl bg-linen animate-pulse border border-sand" />
      ) : (
        <SettingsForm
          key={`${index.config.campaign_title}|${index.config.active_heroes.join(',')}`}
          index={index}
        />
      )}

      {/* AI Provider Status Card */}
      <section className="rounded-2xl border border-sand bg-cream p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-brand" />
            <h2 className="font-display text-lg font-semibold text-ink">
              AI &amp; Image Provider Status
            </h2>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              aiStatus?.textConfigured
                ? 'bg-emerald-soft text-emerald-brand'
                : 'bg-amber-soft text-amber-deep'
            }`}
          >
            {aiStatus?.textConfigured
              ? `Active: ${aiStatus.provider === 'openai' ? 'OpenAI' : 'Google Gemini'}`
              : 'Not Configured (Local Mode)'}
          </span>
        </div>

        {aiStatus?.textConfigured ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-parchment border border-sand p-3">
              <div className="text-ink-soft font-semibold uppercase text-[10px]">Text Model</div>
              <div className="font-mono font-semibold text-ink mt-0.5">{aiStatus.textModel}</div>
            </div>
            <div className="rounded-xl bg-parchment border border-sand p-3">
              <div className="text-ink-soft font-semibold uppercase text-[10px]">Image Model</div>
              <div className="font-mono font-semibold text-ink mt-0.5">{aiStatus.imageModel}</div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 text-xs text-ink-muted leading-relaxed">
            <p>
              Hero Kids Campaign Studio runs completely offline with zero keys required. To enable
              AI brainstorming, recap parsing, and automatic custom artwork, create{' '}
              <code className="bg-linen px-1.5 py-0.5 rounded font-mono">.env.local</code> in the
              project root (see <code className="bg-linen px-1.5 py-0.5 rounded font-mono">.env.local.example</code>):
            </p>
            <pre className="rounded-xl bg-[#23272e] text-[#f3ede0] p-4 font-mono text-[11px] overflow-x-auto">{`# Option A: OpenAI
OPENAI_API_KEY=sk-...
OPENAI_TEXT_MODEL=gpt-4o-mini
OPENAI_IMAGE_MODEL=gpt-image-1

# Option B: Google Gemini
GEMINI_API_KEY=...
GEMINI_TEXT_MODEL=gemini-2.5-flash
GEMINI_IMAGE_MODEL=imagen-3.0-generate-002`}</pre>
            <p className="text-[11px] text-ink-soft">
              Restart the server after updating <code>.env.local</code>.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

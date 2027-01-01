'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Globe,
  Lock,
  LogOut,
  Palette,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
} from 'lucide-react';
import type { CampaignIndex, WorldAccent, WorldKind } from '@/lib/campaign/types';
import { worldFetch } from '@/lib/world-fetch';
import { useCampaign } from './CampaignProvider';
import { WORLD_ACCENT_DOT } from './WorldSwitcher';

const STYLE_PRESETS = [
  {
    label: 'Warme Aquarel & Inkt',
    prompt:
      'warm watercolor and ink storybook illustration, clean white background, whimsical fantasy, crisp delicate dark brown ink linework, soft emerald and golden-amber washes',
  },
  {
    label: 'Knus Prentenboek (Gouache)',
    prompt:
      'cozy gouache children picture book illustration, clean white background, playful soft textures, rounded expressive silhouettes, warm lantern light',
  },
  {
    label: 'Handgetekend Kleurpotlood',
    prompt:
      'hand-inked pen and colored pencil tabletop RPG illustration, clean white background, crisp outlines, vibrant storybook fantasy palette',
  },
];

const ACCENTS: Array<{ id: WorldAccent; label: string }> = [
  { id: 'amber', label: 'Barnsteen' },
  { id: 'emerald', label: 'Smaragd' },
  { id: 'indigo', label: 'Indigo' },
  { id: 'crimson', label: 'Karmijn' },
  { id: 'slate', label: 'Leisteen' },
];

function SettingsForm({ index }: { index: CampaignIndex }) {
  const { refresh, applyWorldResponse, showToast } = useCampaign();
  const [title, setTitle] = useState(index.config.campaign_title);
  const [description, setDescription] = useState(index.config.description);
  const [kind, setKind] = useState<WorldKind>(index.config.kind);
  const [accent, setAccent] = useState<WorldAccent>(index.config.accent);
  const [artPrompt, setArtPrompt] = useState(index.config.art_style_prompt);
  const [activeHeroes, setActiveHeroes] = useState<string[]>(index.config.active_heroes);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  const canReset =
    Boolean(index.config.seed_template) ||
    index.config.kind === 'tutorial' ||
    index.config.kind === 'sandbox';

  const toggleHero = (slug: string) => {
    setActiveHeroes((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await worldFetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...index.config,
          campaign_title: title.trim() || 'Hero Kids Campagne',
          description: description.trim(),
          kind,
          accent,
          art_style_prompt: artPrompt.trim(),
          active_heroes: activeHeroes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Kon instellingen niet opslaan.');
      await refresh();
      showToast(`Opgeslagen: ./campaign/worlds/${index.worldId}/config.yaml`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Opslaan mislukt.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (
      !confirm(
        `Weet je zeker dat je "${index.config.campaign_title}" wilt terugzetten naar de oorspronkelijke staat?`
      )
    ) {
      return;
    }
    setResetting(true);
    try {
      const res = await fetch(`/api/worlds/${encodeURIComponent(index.worldId)}/reset`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Resetten mislukt.');
      applyWorldResponse({ activeWorldId: index.worldId, index: data.index, worlds: data.worlds });
      showToast(`Wereld gereset: ${data.world.title}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Resetten mislukt.', 'error');
    } finally {
      setResetting(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="rounded-2xl border border-sand bg-cream p-6 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5">
            Wereld- / Campagnetitel
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5">
            Wereldtype
          </label>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as WorldKind)}
            className="w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
          >
            <option value="campaign">Campagne</option>
            <option value="sandbox">Zandbak (Sandbox)</option>
            <option value="tutorial">Tutorial</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5">
            Korte beschrijving
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="bijv. Zondagochtend groep met Anna en Sem"
            className="w-full rounded-xl border border-sand bg-white px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5">
            Accentkleur
          </label>
          <div className="flex items-center gap-2 pt-1">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAccent(a.id)}
                title={a.label}
                className={`h-7 w-7 rounded-full flex items-center justify-center border-2 ${
                  accent === a.id ? 'border-ink' : 'border-transparent'
                }`}
              >
                <span className={`h-5 w-5 rounded-full ${WORLD_ACCENT_DOT[a.id]}`} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-amber-brand" />
          <label className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Vaste Algemene Tekenstijl-prompt
          </label>
        </div>
        <textarea
          rows={4}
          value={artPrompt}
          onChange={(e) => setArtPrompt(e.target.value)}
          className="w-full rounded-xl border border-sand bg-white p-3 text-sm text-ink leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
        />
        <div className="flex flex-wrap gap-2">
          <span className="text-[11px] font-semibold text-ink-soft self-center">Voorinstellingen:</span>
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
            Actieve Helden (voor Dashboard &amp; AI-verhaalcontext)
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

      <div className="flex items-center justify-between gap-3 flex-wrap pt-2 border-t border-sand/70">
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/worlds"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-parchment px-3.5 py-2 text-xs font-semibold text-ink hover:bg-linen"
          >
            <Globe className="w-3.5 h-3.5" /> Werelden beheren
          </Link>
          {canReset && (
            <button
              type="button"
              disabled={resetting}
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-brand/30 bg-indigo-soft/60 px-3.5 py-2 text-xs font-semibold text-indigo-brand hover:bg-indigo-soft disabled:opacity-60"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {resetting ? 'Resetten...' : 'Wereld resetten'}
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-deep disabled:opacity-60 shadow-xs"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Opslaan...' : 'config.yaml opslaan'}
        </button>
      </div>
    </form>
  );
}

export function SettingsClient() {
  const { index, aiStatus, authEnabled, loading } = useCampaign();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      window.location.assign('/login');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 md:px-8 py-7 space-y-6">
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-amber-brand">
          Algemene Instellingen ·{' '}
          {index ? `./campaign/worlds/${index.worldId}/config.yaml` : './campaign/worlds/'}
        </div>
        <h1 className="font-display text-3xl font-semibold text-ink">Instellingen</h1>
        <p className="text-sm text-ink-muted mt-1">
          Zet de vaste tekenstijl en wereldinstellingen van de actieve wereld vast zodat elke held,
          personage, monster en voorwerp dezelfde visuele sfeer krijgt.
        </p>
      </div>

      {loading || !index ? (
        <div className="h-64 rounded-2xl bg-linen animate-pulse border border-sand" />
      ) : (
        <SettingsForm
          key={`${index.worldId}|${index.config.campaign_title}|${index.config.kind}|${index.config.accent}|${index.config.active_heroes.join(',')}`}
          index={index}
        />
      )}

      <section className="rounded-2xl border border-sand bg-cream p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-brand" />
            <h2 className="font-display text-lg font-semibold text-ink">
              Status AI- &amp; Afbeeldingsprovider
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
              ? `Actief: ${aiStatus.provider === 'openai' ? 'OpenAI' : 'Google Gemini'}`
              : 'Niet ingesteld (Lokale modus)'}
          </span>
        </div>

        {aiStatus?.textConfigured ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-parchment border border-sand p-3">
              <div className="text-ink-soft font-semibold uppercase text-[10px]">Tekstmodel</div>
              <div className="font-mono font-semibold text-ink mt-0.5">{aiStatus.textModel}</div>
            </div>
            <div className="rounded-xl bg-parchment border border-sand p-3">
              <div className="text-ink-soft font-semibold uppercase text-[10px]">Afbeeldingsmodel</div>
              <div className="font-mono font-semibold text-ink mt-0.5">{aiStatus.imageModel}</div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 text-xs text-ink-muted leading-relaxed">
            <p>
              Hero Kids Campagnestudio werkt volledig offline zonder API-sleutels. Wil je live
              AI-brainstorms, de verslag-parser en automatische illustraties gebruiken? Maak dan{' '}
              <code className="bg-linen px-1.5 py-0.5 rounded font-mono">.env.local</code> aan in de
              projectmap (zie <code className="bg-linen px-1.5 py-0.5 rounded font-mono">.env.local.example</code>):
            </p>
            <pre className="rounded-xl bg-[#23272e] text-[#f3ede0] p-4 font-mono text-[11px] overflow-x-auto">{`# Optie A: OpenAI
OPENAI_API_KEY=sk-...
OPENAI_TEXT_MODEL=gpt-4o-mini
OPENAI_IMAGE_MODEL=gpt-image-1

# Optie B: Google Gemini
GEMINI_API_KEY=...
GEMINI_TEXT_MODEL=gemini-2.5-flash
GEMINI_IMAGE_MODEL=gemini-nano-banana-3`}</pre>
            <p className="text-[11px] text-ink-soft">
              Herstart de server na het opslaan van <code>.env.local</code>, of stel deze
              variabelen in via Docker / Synology Container Manager (<code>.env</code>).
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-sand bg-cream p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-brand" />
            <h2 className="font-display text-lg font-semibold text-ink">
              Toegangsbeveiliging (Internet &amp; NAS)
            </h2>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              authEnabled
                ? 'bg-emerald-soft text-emerald-brand'
                : 'bg-amber-soft text-amber-deep'
            }`}
          >
            {authEnabled ? 'Wachtwoordbeveiliging actief' : 'Niet beveiligd (open modus)'}
          </span>
        </div>

        {authEnabled ? (
          <div className="flex items-center justify-between gap-4 flex-wrap text-xs text-ink-muted">
            <p className="leading-relaxed">
              De studio is afgeschermd met <code className="bg-linen px-1.5 py-0.5 rounded font-mono">STUDIO_PASSWORD</code>.
              Alle pagina&apos;s, API-routes en geüploade afbeeldingen vereisen een geldige sessie.
            </p>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-parchment px-3.5 py-2 text-xs font-semibold text-ink hover:border-sand-strong transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Uitloggen
            </button>
          </div>
        ) : (
          <div className="space-y-2 text-xs text-ink-muted leading-relaxed">
            <p>
              Er is momenteel geen wachtwoord ingesteld. Dat is handig voor lokaal gebruik,
              maar stel vóórdat je de app op internet zet altijd{' '}
              <code className="bg-linen px-1.5 py-0.5 rounded font-mono">STUDIO_PASSWORD</code> in
              via je <code className="bg-linen px-1.5 py-0.5 rounded font-mono">.env</code> (Synology
              Container Manager) of{' '}
              <code className="bg-linen px-1.5 py-0.5 rounded font-mono">.env.local</code>.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Copy,
  FlaskConical,
  GraduationCap,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import type { WorldAccent, WorldKind, WorldTemplateId } from '@/lib/campaign/types';
import { setClientWorldId } from '@/lib/world-fetch';
import { useCampaign, type CreateWorldPreset } from './CampaignProvider';

type WizardMode = WorldTemplateId | 'clone';

const MODE_OPTIONS: Array<{
  id: WizardMode;
  label: string;
  description: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultKind: WorldKind;
  defaultAccent: WorldAccent;
  Icon: React.ComponentType<{ className?: string }>;
  tone: string;
}> = [
  {
    id: 'blank',
    label: 'Lege Campagne',
    description: 'Schone lei met alleen het basisregels-sneloverzicht en lege huisregels.',
    defaultTitle: 'Nieuwe Campagne',
    defaultDescription: 'Een gloednieuw Hero Kids avontuur vanaf nul.',
    defaultKind: 'campaign',
    defaultAccent: 'amber',
    Icon: Sparkles,
    tone: 'text-amber-deep bg-amber-soft border-amber-brand/30',
  },
  {
    id: 'sandbox',
    label: 'Zandbak (Sandbox)',
    description: 'Oefenwereld voor homebrew-monsters, AI-prompts, rasters en printtests.',
    defaultTitle: 'Nieuwe Zandbak',
    defaultDescription: 'Vrijuit experimenteren zonder echte campagnes aan te raken.',
    defaultKind: 'sandbox',
    defaultAccent: 'indigo',
    Icon: FlaskConical,
    tone: 'text-indigo-brand bg-indigo-soft border-indigo-brand/30',
  },
  {
    id: 'tutorial-kelder-vol-ratten',
    label: 'Tutorial: Kelder Vol Ratten',
    description: 'Compleet Nederlands startersavontuur met 4 helden, 4 kaarten en rondleiding.',
    defaultTitle: 'Kelder Vol Ratten',
    defaultDescription: 'Het officiële Nederlandse startersavontuur in Rivenshore.',
    defaultKind: 'tutorial',
    defaultAccent: 'emerald',
    Icon: GraduationCap,
    tone: 'text-emerald-brand bg-emerald-soft border-emerald-brand/30',
  },
  {
    id: 'fluistermoeras',
    label: 'Voorbeeld: Fluistermoeras',
    description: 'Leo, Mira, Snaggle de Goblin en de Moerasgolem inclusief artwork.',
    defaultTitle: 'De Kronieken van het Fluistermoeras',
    defaultDescription: 'Avonturen rond Wilgenbeek en de Verzonken Ruïnes.',
    defaultKind: 'campaign',
    defaultAccent: 'amber',
    Icon: BookOpen,
    tone: 'text-[#463a2a] bg-[#ece6dc] border-[#cdbfa9]',
  },
  {
    id: 'clone',
    label: 'Dupliceer Bestaande Wereld',
    description: 'Kopieer een hele wereld (inclusief helden, kaarten & artwork) als nieuwe sessie.',
    defaultTitle: '',
    defaultDescription: '',
    defaultKind: 'campaign',
    defaultAccent: 'amber',
    Icon: Copy,
    tone: 'text-[#25526b] bg-[#e3edf2] border-[#b7cedb]',
  },
];

const ACCENT_OPTIONS: Array<{ id: WorldAccent; label: string; dot: string }> = [
  { id: 'amber', label: 'Barnsteen', dot: 'bg-amber-brand' },
  { id: 'emerald', label: 'Smaragd', dot: 'bg-emerald-brand' },
  { id: 'indigo', label: 'Indigo', dot: 'bg-indigo-brand' },
  { id: 'crimson', label: 'Karmijn', dot: 'bg-crimson-brand' },
  { id: 'slate', label: 'Leisteen', dot: 'bg-ink-muted' },
];

const ART_PRESETS = [
  { label: 'Huidige/Standaard', prompt: '' },
  {
    label: 'Warme Aquarel',
    prompt:
      'warm watercolor and ink storybook illustration, clean white background, whimsical fantasy, crisp delicate dark brown ink linework',
  },
  {
    label: 'Gouache Prentenboek',
    prompt:
      'cozy gouache children picture book illustration, clean white background, playful soft textures, warm lantern light',
  },
  {
    label: 'Kleurpotlood',
    prompt:
      'hand-inked pen and colored pencil tabletop RPG illustration, clean white background, vibrant storybook fantasy palette',
  },
];

function CreateWorldDialog({
  preset,
  onClose,
}: {
  preset: CreateWorldPreset | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const { worlds, activeWorldId, refresh, showToast } = useCampaign();

  const initialMode: WizardMode = preset?.mode ?? 'blank';
  const opt = MODE_OPTIONS.find((o) => o.id === initialMode) ?? MODE_OPTIONS[0];
  const fallbackSrc = preset?.sourceWorldId || activeWorldId || worlds[0]?.id || '';
  const srcWorld = worlds.find((w) => w.id === fallbackSrc);

  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [sourceWorldId, setSourceWorldId] = useState(fallbackSrc);
  const [title, setTitle] = useState(
    initialMode === 'clone' && srcWorld ? `${srcWorld.title} (Campagne)` : opt.defaultTitle
  );
  const [description, setDescription] = useState(
    initialMode === 'clone' && srcWorld ? srcWorld.description : opt.defaultDescription
  );
  const [kind, setKind] = useState<WorldKind>(
    initialMode === 'clone' ? 'campaign' : opt.defaultKind
  );
  const [accent, setAccent] = useState<WorldAccent>(
    initialMode === 'clone' && srcWorld ? srcWorld.accent : opt.defaultAccent
  );
  const [artPrompt, setArtPrompt] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectMode = (nextMode: WizardMode) => {
    setMode(nextMode);
    const nextOpt = MODE_OPTIONS.find((o) => o.id === nextMode);
    if (!nextOpt) return;
    if (nextMode === 'clone') {
      const src = worlds.find((w) => w.id === sourceWorldId) ?? worlds[0];
      if (src) {
        setSourceWorldId(src.id);
        setTitle(`${src.title} (Kopie)`);
        setDescription(src.description);
        setKind('campaign');
        setAccent(src.accent);
      }
    } else {
      setTitle(nextOpt.defaultTitle);
      setDescription(nextOpt.defaultDescription);
      setKind(nextOpt.defaultKind);
      setAccent(nextOpt.defaultAccent);
    }
  };

  const handleSourceChange = (nextSourceId: string) => {
    setSourceWorldId(nextSourceId);
    const src = worlds.find((w) => w.id === nextSourceId);
    if (src && mode === 'clone') {
      setTitle(`${src.title} (Kopie)`);
      setDescription(src.description);
      setAccent(src.accent);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (mode === 'clone' && !sourceWorldId) {
      showToast('Kies eerst een bronwereld om te dupliceren.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/worlds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          title: title.trim(),
          description: description.trim(),
          kind,
          accent,
          art_style_prompt: artPrompt.trim() || undefined,
          sourceWorldId: mode === 'clone' ? sourceWorldId : undefined,
          selectAfterCreate: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Kon wereld niet aanmaken.');
      }
      setClientWorldId(data.world.id);
      await refresh(data.world.id);
      onClose();
      showToast(`Wereld aangemaakt: ${data.world.title}`);
      router.push('/');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Aanmaken mislukt.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-[75] flex items-center justify-center bg-ink/45 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-world-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-sand bg-cream shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-sand bg-linen/70">
          <div>
            <h2 id="create-world-title" className="font-display text-xl font-semibold text-ink">
              Nieuwe Wereld Aanmaken
            </h2>
            <p className="text-xs text-ink-muted">
              Start een extra campagne, een oefen-zandbak of dupliceer een bestaande wereld.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-sand/60"
            aria-label="Sluiten"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 max-h-[82vh] overflow-y-auto">
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted">
              Kies een startpunt
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MODE_OPTIONS.map((option) => {
                const active = mode === option.id;
                const Icon = option.Icon;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => selectMode(option.id)}
                    className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-amber-brand bg-amber-soft/35 ring-2 ring-amber-brand/20'
                        : 'border-sand bg-parchment/50 hover:bg-linen'
                    }`}
                  >
                    <div
                      className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${option.tone}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-ink">{option.label}</div>
                      <p className="text-[11px] text-ink-muted leading-snug mt-0.5">
                        {option.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {mode === 'clone' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1">
                Bronwereld om te dupliceren
              </label>
              <select
                value={sourceWorldId}
                onChange={(e) => handleSourceChange(e.target.value)}
                className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
              >
                {worlds.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title} ({w.id})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1">
                Wereldnaam
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="bijv. Vrijdaggroep — Rivenshore"
                className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1">
                Type wereld
              </label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as WorldKind)}
                className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
              >
                <option value="campaign">Campagne (echt spel)</option>
                <option value="sandbox">Zandbak (testen)</option>
                <option value="tutorial">Tutorial (rondleiding)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1">
              Korte beschrijving (optioneel)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="bijv. Zondagochtend met Emma en Finn"
              className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted">
                Accentkleur
              </label>
              <div className="flex items-center gap-2">
                {ACCENT_OPTIONS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAccent(a.id)}
                    title={a.label}
                    className={`h-7 w-7 rounded-full flex items-center justify-center border-2 transition-transform ${
                      accent === a.id ? 'border-ink scale-110' : 'border-transparent hover:scale-105'
                    }`}
                  >
                    <span className={`h-5 w-5 rounded-full ${a.dot}`} />
                  </button>
                ))}
              </div>
            </div>

            {mode !== 'clone' && (
              <div className="space-y-1.5 flex-1">
                <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted">
                  Tekenstijl (optioneel)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ART_PRESETS.map((p) => {
                    const selected = artPrompt === p.prompt;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setArtPrompt(p.prompt)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                          selected
                            ? 'bg-amber-soft border-amber-brand text-amber-deep'
                            : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-sand/70">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm font-medium text-ink-muted hover:bg-linen"
            >
              Annuleren
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Aanmaken...' : 'Wereld Aanmaken & Openen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreateWorldModal() {
  const { createWorldModalOpen, createWorldPreset, closeCreateWorldModal } = useCampaign();
  if (!createWorldModalOpen) return null;
  const key = `${createWorldPreset?.mode ?? 'blank'}|${createWorldPreset?.sourceWorldId ?? ''}`;
  return <CreateWorldDialog key={key} preset={createWorldPreset} onClose={closeCreateWorldModal} />;
}

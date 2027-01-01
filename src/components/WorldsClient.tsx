'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Globe,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { WorldAccent, WorldKind, WorldSummary } from '@/lib/campaign/types';
import { useCampaign } from './CampaignProvider';
import { WORLD_ACCENT_DOT, WORLD_KIND_META } from './WorldSwitcher';

const ACCENT_CHOICES: Array<{ id: WorldAccent; label: string; dot: string }> = [
  { id: 'amber', label: 'Barnsteen', dot: 'bg-amber-brand' },
  { id: 'emerald', label: 'Smaragd', dot: 'bg-emerald-brand' },
  { id: 'indigo', label: 'Indigo', dot: 'bg-indigo-brand' },
  { id: 'crimson', label: 'Karmijn', dot: 'bg-crimson-brand' },
  { id: 'slate', label: 'Leisteen', dot: 'bg-ink-muted' },
];

export function WorldsClient() {
  const {
    worlds,
    activeWorldId,
    loading,
    refresh,
    switchWorld,
    applyWorldResponse,
    openCreateWorldModal,
    showToast,
  } = useCampaign();

  const [filterKind, setFilterKind] = useState<'all' | WorldKind>('all');
  const [editingWorld, setEditingWorld] = useState<WorldSummary | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editKind, setEditKind] = useState<WorldKind>('campaign');
  const [editAccent, setEditAccent] = useState<WorldAccent>('amber');
  const [editDefault, setEditDefault] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const visibleWorlds = useMemo(() => {
    if (filterKind === 'all') return worlds;
    return worlds.filter((w) => w.kind === filterKind);
  }, [worlds, filterKind]);

  const counts = useMemo(() => {
    return {
      all: worlds.length,
      campaign: worlds.filter((w) => w.kind === 'campaign').length,
      sandbox: worlds.filter((w) => w.kind === 'sandbox').length,
      tutorial: worlds.filter((w) => w.kind === 'tutorial').length,
    };
  }, [worlds]);

  const openEdit = (world: WorldSummary) => {
    setEditingWorld(world);
    setEditTitle(world.title);
    setEditDescription(world.description);
    setEditKind(world.kind);
    setEditAccent(world.accent);
    setEditDefault(world.isDefault);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorld || !editTitle.trim()) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/worlds/${encodeURIComponent(editingWorld.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim(),
          kind: editKind,
          accent: editAccent,
          setAsDefault: editDefault,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Kon wereld niet opslaan.');
      await refresh();
      setEditingWorld(null);
      showToast(`Wereld bijgewerkt: ${data.world.title}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Opslaan mislukt.', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleReset = async (world: WorldSummary) => {
    if (
      !confirm(
        `Weet je zeker dat je "${world.title}" wilt terugzetten naar de oorspronkelijke staat? Alle eigen wijzigingen in deze wereld gaan verloren.`
      )
    ) {
      return;
    }
    setBusyId(world.id);
    try {
      const res = await fetch(`/api/worlds/${encodeURIComponent(world.id)}/reset`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Resetten mislukt.');
      if (world.id === activeWorldId) {
        applyWorldResponse({ activeWorldId: world.id, index: data.index, worlds: data.worlds });
      } else {
        applyWorldResponse({ worlds: data.worlds });
      }
      showToast(`Wereld gereset: ${world.title}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Resetten mislukt.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (world: WorldSummary) => {
    if (worlds.length <= 1) {
      showToast('Je kunt de laatst overgebleven wereld niet verwijderen.', 'error');
      return;
    }
    if (
      !confirm(
        `Wereld "${world.title}" en alle bestanden/afbeeldingen in ./campaign/worlds/${world.id}/ blijvend verwijderen?`
      )
    ) {
      return;
    }
    setBusyId(world.id);
    try {
      const res = await fetch(`/api/worlds/${encodeURIComponent(world.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verwijderen mislukt.');
      if (world.id === activeWorldId) {
        await refresh(data.fallbackWorldId);
      } else {
        await refresh();
      }
      showToast(`Wereld "${world.title}" verwijderd.`, 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Verwijderen mislukt.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const canReset = (world: WorldSummary) =>
    Boolean(world.seedTemplate) || world.kind === 'tutorial' || world.kind === 'sandbox';

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-amber-brand">
            Multi-wereld beheer · ./campaign/worlds/
          </div>
          <h1 className="font-display text-3xl font-semibold text-ink flex items-center gap-2.5 mt-0.5">
            <Globe className="w-7 h-7 text-amber-brand" />
            Werelden
          </h1>
          <p className="text-sm text-ink-muted mt-1 max-w-2xl">
            Beheer meerdere losse campagnes, test vrijuit in een zandbak en probeer de kant-en-klare{' '}
            <em>Kelder Vol Ratten</em> tutorialwereld uit.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreateWorldModal()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep shrink-0 shadow-xs"
        >
          <Plus className="w-4 h-4" /> Nieuwe Wereld
        </button>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `Alle (${counts.all})` },
            { id: 'campaign', label: `Campagnes (${counts.campaign})` },
            { id: 'sandbox', label: `Zandbakken (${counts.sandbox})` },
            { id: 'tutorial', label: `Tutorials (${counts.tutorial})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterKind(tab.id)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filterKind === tab.id
                ? 'bg-cream border-amber-brand/50 text-amber-deep shadow-xs'
                : 'bg-linen/60 border-sand text-ink-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && worlds.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-linen animate-pulse border border-sand" />
          ))}
        </div>
      ) : visibleWorlds.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sand-strong bg-cream p-10 text-center space-y-3">
          <Globe className="w-9 h-9 mx-auto text-ink-soft opacity-50" />
          <p className="text-sm font-medium text-ink">Geen werelden in deze categorie.</p>
          <button
            type="button"
            onClick={() =>
              openCreateWorldModal({
                mode:
                  filterKind === 'sandbox'
                    ? 'sandbox'
                    : filterKind === 'tutorial'
                      ? 'tutorial-kelder-vol-ratten'
                      : 'blank',
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-xs font-semibold text-white hover:bg-amber-deep"
          >
            <Plus className="w-3.5 h-3.5" /> Maak een wereld aan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleWorlds.map((world) => {
            const meta = WORLD_KIND_META[world.kind];
            const Icon = meta.Icon;
            const isActive = world.id === activeWorldId;
            const isBusy = busyId === world.id;

            return (
              <div
                key={world.id}
                className={`rounded-2xl border bg-cream p-5 flex flex-col gap-4 transition-all ${
                  isActive
                    ? 'border-amber-brand/60 ring-2 ring-amber-brand/15 shadow-sm'
                    : 'border-sand hover:border-sand-strong'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`h-3 w-3 rounded-full shrink-0 ${WORLD_ACCENT_DOT[world.accent]}`}
                      />
                      <h2 className="font-display text-xl font-semibold text-ink truncate">
                        {world.title}
                      </h2>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${meta.badgeCls}`}
                      >
                        <Icon className="w-3 h-3" />
                        {meta.label}
                      </span>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-soft text-emerald-brand border border-emerald-brand/30 px-2 py-0.5 text-[10.5px] font-bold">
                          <Check className="w-3 h-3" /> Actief
                        </span>
                      )}
                      {world.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-linen text-ink-muted border border-sand px-2 py-0.5 text-[10.5px] font-semibold">
                          <Star className="w-2.5 h-2.5 text-amber-brand" /> Standaard
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-ink-muted leading-relaxed min-h-[2.25rem]">
                  {world.description || 'Geen beschrijving ingesteld.'}
                </p>

                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    { label: 'Helden', value: world.counts.heroes },
                    { label: 'Monsters', value: world.counts.creatures },
                    { label: 'Sessies', value: world.counts.sessions },
                    { label: 'Kaarten', value: world.counts.maps },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-xl border border-sand/80 bg-parchment/70 py-2"
                    >
                      <div className="font-display text-base font-semibold text-ink leading-none">
                        {s.value}
                      </div>
                      <div className="text-[10px] text-ink-soft mt-1">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="text-[11px] font-mono text-ink-soft truncate">
                  ./campaign/worlds/{world.id}/
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-sand/70">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => openEdit(world)}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1 rounded-xl border border-sand bg-parchment px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-linen disabled:opacity-50"
                      title="Wereld bewerken"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Bewerken
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openCreateWorldModal({ mode: 'clone', sourceWorldId: world.id })
                      }
                      disabled={isBusy}
                      className="inline-flex items-center gap-1 rounded-xl border border-sand bg-parchment px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-linen disabled:opacity-50"
                      title="Dupliceer als nieuwe wereld"
                    >
                      <Copy className="w-3.5 h-3.5" /> Dupliceer
                    </button>
                    {canReset(world) && (
                      <button
                        type="button"
                        onClick={() => handleReset(world)}
                        disabled={isBusy}
                        className="inline-flex items-center gap-1 rounded-xl border border-indigo-brand/30 bg-indigo-soft/60 px-2.5 py-1.5 text-xs font-semibold text-indigo-brand hover:bg-indigo-soft disabled:opacity-50"
                        title="Herstel oorspronkelijke staat"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="w-3.5 h-3.5" />
                        )}
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(world)}
                      disabled={isBusy || worlds.length <= 1}
                      className="inline-flex items-center gap-1 rounded-xl border border-crimson-brand/25 bg-crimson-soft/40 px-2.5 py-1.5 text-xs font-medium text-crimson-brand hover:bg-crimson-soft disabled:opacity-40"
                      title={
                        worlds.length <= 1
                          ? 'Laatste wereld kan niet worden verwijderd'
                          : 'Wereld verwijderen'
                      }
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => switchWorld(world.id, '/')}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-ink text-white hover:bg-ink/85'
                        : 'bg-amber-brand text-white hover:bg-amber-deep'
                    }`}
                  >
                    Openen <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingWorld && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-ink/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingWorld(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-sand bg-cream shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-sand bg-linen/70">
              <h2 className="font-display text-lg font-semibold text-ink">Wereld Bewerken</h2>
              <button
                type="button"
                onClick={() => setEditingWorld(null)}
                className="p-1 rounded-lg text-ink-muted hover:bg-sand/60"
                aria-label="Sluiten"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1">
                  Titel
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1">
                  Beschrijving
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1">
                    Type
                  </label>
                  <select
                    value={editKind}
                    onChange={(e) => setEditKind(e.target.value as WorldKind)}
                    className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink"
                  >
                    <option value="campaign">Campagne</option>
                    <option value="sandbox">Zandbak</option>
                    <option value="tutorial">Tutorial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1">
                    Accentkleur
                  </label>
                  <div className="flex items-center gap-1.5 pt-1.5">
                    {ACCENT_CHOICES.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setEditAccent(c.id)}
                        title={c.label}
                        className={`h-6 w-6 rounded-full flex items-center justify-center border-2 ${
                          editAccent === c.id ? 'border-ink' : 'border-transparent'
                        }`}
                      >
                        <span className={`h-4 w-4 rounded-full ${c.dot}`} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={editDefault}
                  onChange={(e) => setEditDefault(e.target.checked)}
                  className="rounded border-sand-strong text-amber-brand"
                />
                Instellen als standaardwereld bij openen van de app
              </label>
              <div className="flex justify-end gap-2 pt-2 border-t border-sand/60">
                <button
                  type="button"
                  onClick={() => setEditingWorld(null)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-ink-muted hover:bg-linen"
                >
                  Annuleren
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep disabled:opacity-60"
                >
                  {savingEdit ? 'Opslaan...' : 'Opslaan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

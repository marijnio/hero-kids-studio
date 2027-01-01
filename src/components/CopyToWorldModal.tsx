'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Copy, Loader2, X } from 'lucide-react';
import type { DocCategory } from '@/lib/campaign/paths';
import { useCampaign } from './CampaignProvider';
import { WORLD_ACCENT_DOT, WORLD_KIND_META } from './WorldSwitcher';

export interface CopyableItem {
  itemType: 'doc' | 'map';
  category?: DocCategory;
  slug: string;
  title: string;
  hasChildMaps?: boolean;
}

function CopyToWorldDialog({
  items,
  onClose,
}: {
  items: CopyableItem[];
  onClose: () => void;
}) {
  const {
    worlds,
    activeWorldId,
    refresh,
    switchWorld,
    openCreateWorldModal,
    showToast,
  } = useCampaign();

  const targetWorlds = worlds.filter((w) => w.id !== activeWorldId);
  const preferred = targetWorlds.find((w) => w.kind === 'campaign') ?? targetWorlds[0];
  const [targetWorldId, setTargetWorldId] = useState(preferred?.id ?? '');
  const [includeChildMaps, setIncludeChildMaps] = useState(true);
  const [copying, setCopying] = useState(false);
  const [doneTargetId, setDoneTargetId] = useState<string | null>(null);
  const [doneSummary, setDoneSummary] = useState<string>('');

  const anyHasChildMaps = items.some((i) => i.itemType === 'map' && i.hasChildMaps);

  const handleCopy = async () => {
    if (!activeWorldId || !targetWorldId || items.length === 0) return;
    setCopying(true);
    try {
      let totalChildMaps = 0;
      for (const item of items) {
        const res = await fetch(`/api/worlds/${encodeURIComponent(activeWorldId)}/copy-item`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetWorldId,
            itemType: item.itemType,
            category: item.category,
            slug: item.slug,
            includeChildMaps,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Kon "${item.title}" niet kopiëren.`);
        }
        totalChildMaps += Array.isArray(data.result?.copiedChildMapSlugs)
          ? data.result.copiedChildMapSlugs.length
          : 0;
      }

      await refresh();
      const targetName =
        worlds.find((w) => w.id === targetWorldId)?.title || targetWorldId;
      const summary =
        items.length === 1
          ? `"${items[0].title}"${totalChildMaps > 0 ? ` (+ ${totalChildMaps} gekoppelde kaart${totalChildMaps === 1 ? '' : 'en'})` : ''} gekopieerd naar ${targetName}.`
          : `${items.length} onderdelen gekopieerd naar ${targetName}.`;
      setDoneTargetId(targetWorldId);
      setDoneSummary(summary);
      showToast(summary);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Kopiëren mislukt.', 'error');
    } finally {
      setCopying(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-[75] flex items-center justify-center bg-ink/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="copy-world-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-sand bg-cream shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-sand bg-linen/65">
          <div className="flex items-center gap-2">
            <Copy className="w-4 h-4 text-amber-brand" />
            <h2 id="copy-world-title" className="font-display text-lg font-semibold text-ink">
              Kopieer naar wereld
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-ink-muted hover:bg-sand/60"
            aria-label="Sluiten"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {doneTargetId ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-brand/30 bg-emerald-soft/60 p-3.5 text-emerald-brand">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-sm font-medium leading-snug">{doneSummary}</p>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-ink-muted hover:bg-linen"
                >
                  Blijf hier
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    onClose();
                    await switchWorld(doneTargetId, '/');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                >
                  Open doelwereld <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : targetWorlds.length === 0 ? (
            <div className="space-y-3 text-sm text-ink-muted">
              <p>
                Er is nog geen andere wereld om naar te kopiëren. Maak eerst een nieuwe campagne of
                zandbak aan!
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-3.5 py-2 text-xs font-medium text-ink-muted hover:bg-linen"
                >
                  Sluiten
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openCreateWorldModal({ mode: 'blank' });
                  }}
                  className="rounded-xl bg-amber-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-deep"
                >
                  Nieuwe wereld maken
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-xs text-ink-muted">
                {items.length === 1 ? (
                  <>
                    Kopieer <span className="font-semibold text-ink">{items[0].title}</span>{' '}
                    (inclusief eventuele afbeelding) naar:
                  </>
                ) : (
                  <>
                    Kopieer <span className="font-semibold text-ink">{items.length} geselecteerde onderdelen</span>{' '}
                    (inclusief afbeeldingen) naar:
                  </>
                )}
              </div>

              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {targetWorlds.map((w) => {
                  const meta = WORLD_KIND_META[w.kind];
                  const selected = targetWorldId === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setTargetWorldId(w.id)}
                      className={`w-full flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-amber-brand bg-amber-soft/40'
                          : 'border-sand bg-parchment/50 hover:bg-linen'
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${WORLD_ACCENT_DOT[w.accent]}`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-ink truncate">{w.title}</div>
                        <div className="text-[11px] text-ink-muted">{meta.label} · {w.id}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {anyHasChildMaps && (
                <label className="flex items-start gap-2 rounded-xl border border-sand bg-linen/50 px-3 py-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeChildMaps}
                    onChange={(e) => setIncludeChildMaps(e.target.checked)}
                    className="mt-0.5 rounded border-sand-strong text-amber-brand focus:ring-amber-brand/40"
                  />
                  <span className="text-xs text-ink leading-snug">
                    <span className="font-semibold block">Kopieer ook gekoppelde kamerkaarten</span>
                    <span className="text-ink-muted">
                      Onderliggende gevechtskaarten en pin-koppelingen worden automatisch bijgewerkt.
                    </span>
                  </span>
                </label>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-sand/60">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-ink-muted hover:bg-linen"
                >
                  Annuleren
                </button>
                <button
                  type="button"
                  disabled={copying || !targetWorldId}
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep disabled:opacity-60"
                >
                  {copying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Copy className="w-4 h-4" />}
                  {copying ? 'Kopiëren...' : 'Kopieer'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function CopyToWorldModal({
  open,
  items,
  onClose,
}: {
  open: boolean;
  items: CopyableItem[];
  onClose: () => void;
}) {
  const { activeWorldId } = useCampaign();
  if (!open) return null;
  const key = `${activeWorldId ?? ''}|${items.map((i) => `${i.itemType}:${i.slug}`).join(',')}`;
  return <CopyToWorldDialog key={key} items={items} onClose={onClose} />;
}

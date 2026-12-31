'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ExternalLink,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  Printer,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type { MapDocument, MapPin as MapPinType } from '@/lib/campaign/types';
import { useCampaign } from './CampaignProvider';
import { EntityArtActions } from './EntityArtActions';

export function MapPinboardClient({ slug }: { slug: string }) {
  const router = useRouter();
  const { index, refresh, showToast } = useCampaign();

  const [map, setMap] = useState<MapDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPins, setShowPins] = useState(true); // true = DM Key, false = Player View
  const [addMode, setAddMode] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/maps/${slug}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Map not found.');
        if (!cancelled) {
          setMap(data.map);
          setDirty(false);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load map.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleSave = async (overrideMap?: MapDocument) => {
    const target = overrideMap ?? map;
    if (!target) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/maps/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: target.title,
          image: target.image,
          pins: target.pins,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed.');
      setMap(data.map);
      setDirty(false);
      await refresh();
      showToast(`Saved maps/${slug}.yaml`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMap = async () => {
    if (!confirm(`Delete map "${map?.title}"?`)) return;
    try {
      const res = await fetch(`/api/maps/${slug}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      await refresh();
      showToast(`Deleted map ${slug}.yaml`, 'info');
      router.push('/maps');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!map || !addMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
    const yPercent = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;
    const nextNumber =
      map.pins.reduce((max, p) => Math.max(max, p.number), 0) + 1;

    const newPin: MapPinType = {
      id: `pin-${Date.now()}`,
      number: nextNumber,
      xPercent: Math.min(99, Math.max(1, xPercent)),
      yPercent: Math.min(99, Math.max(1, yPercent)),
      label: `Encounter #${nextNumber}`,
      notes: '',
      linkedEntitySlug: '',
    };

    setMap({ ...map, pins: [...map.pins, newPin] });
    setSelectedPinId(newPin.id);
    setShowPins(true);
    setAddMode(false);
    setDirty(true);
  };

  const updatePin = (pinId: string, patch: Partial<MapPinType>) => {
    if (!map) return;
    setMap({
      ...map,
      pins: map.pins.map((p) => (p.id === pinId ? { ...p, ...patch } : p)),
    });
    setDirty(true);
  };

  const removePin = (pinId: string) => {
    if (!map) return;
    setMap({ ...map, pins: map.pins.filter((p) => p.id !== pinId) });
    if (selectedPinId === pinId) setSelectedPinId(null);
    setDirty(true);
  };

  const selectedPin = map?.pins.find((p) => p.id === selectedPinId) ?? null;
  const allLinkableDocs = (index?.docs ?? []).filter((d) => d.category !== 'rules');
  const linkedDoc = selectedPin?.linkedEntitySlug
    ? allLinkableDocs.find((d) => d.slug === selectedPin.linkedEntitySlug)
    : null;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="h-96 rounded-2xl bg-linen animate-pulse" />
      </div>
    );
  }

  if (error || !map) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16 space-y-4">
        <div className="rounded-2xl border border-crimson-brand/30 bg-crimson-soft/60 p-6 text-crimson-brand">
          <h1 className="font-display text-xl font-semibold">Map unavailable</h1>
          <p className="text-sm mt-1">{error}</p>
        </div>
        <Link href="/maps" className="text-sm font-semibold text-amber-deep hover:underline">
          ← Back to Maps
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-5 space-y-4">
      {/* Toolbar */}
      <header className="rounded-2xl border border-sand bg-cream px-4 py-3 flex flex-col gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/maps"
            className="rounded-xl border border-sand bg-parchment p-2 text-ink-muted hover:text-ink hover:bg-linen shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={map.title}
                onChange={(e) => {
                  setMap({ ...map, title: e.target.value });
                  setDirty(true);
                }}
                className="font-display text-xl font-semibold text-ink bg-transparent border-b border-transparent focus:border-amber-brand focus:outline-none min-w-0 w-full"
              />
              {dirty && (
                <span className="rounded-full bg-amber-soft px-2 py-0.5 text-[10px] font-bold text-amber-deep shrink-0">
                  ● Unsaved
                </span>
              )}
            </div>
            <div className="text-[11px] font-mono text-ink-soft">
              ./campaign/maps/{slug}.yaml · {map.pins.length} pins
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowPins((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              showPins
                ? 'bg-emerald-soft border-emerald-brand/35 text-emerald-brand'
                : 'bg-indigo-soft border-indigo-brand/35 text-indigo-brand'
            }`}
          >
            {showPins ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {showPins ? 'DM Key (Pins Visible)' : 'Player View (Clean Map)'}
          </button>

          <button
            type="button"
            onClick={() => {
              setAddMode((m) => !m);
              if (!showPins) setShowPins(true);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              addMode
                ? 'bg-amber-brand border-amber-brand text-white'
                : 'bg-cream border-sand text-ink hover:bg-linen'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            {addMode ? 'Click Map to Place Pin...' : 'Drop Pin'}
          </button>

          <EntityArtActions
            compact
            targetType="map"
            slug={slug}
            name={map.title}
            description={`Battlemap for ${map.title}`}
            onImageUpdated={(url) => {
              setMap({ ...map, image: url });
              setDirty(true);
            }}
          />

          <Link
            href={`/print?mode=map&slug=${slug}&layer=${showPins ? 'dm' : 'player'}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:bg-linen"
          >
            <Printer className="w-3.5 h-3.5" /> Print {showPins ? 'DM Key' : 'Player Map'}
          </Link>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-deep disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
          </button>

          <button
            type="button"
            onClick={handleDeleteMap}
            className="rounded-xl border border-sand bg-cream p-1.5 text-ink-muted hover:text-crimson-brand hover:border-crimson-brand/40"
            title="Delete map"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Map Canvas */}
        <div className="lg:col-span-2 rounded-2xl border border-sand bg-cream p-3 shadow-xs">
          {map.image ? (
            <div
              onClick={handleCanvasClick}
              className={`relative w-full overflow-hidden rounded-xl border border-sand select-none ${
                addMode ? 'cursor-crosshair ring-2 ring-amber-brand/50' : ''
              }`}
            >
              <img
                src={map.image}
                alt={map.title}
                className="w-full h-auto block"
                draggable={false}
              />

              {showPins &&
                map.pins.map((pin) => {
                  const active = pin.id === selectedPinId;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPinId(pin.id);
                      }}
                      style={{
                        left: `${pin.xPercent}%`,
                        top: `${pin.yPercent}%`,
                      }}
                      title={`#${pin.number}: ${pin.label}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md transition-transform hover:scale-110 ${
                        active
                          ? 'bg-crimson-brand border-white text-white scale-110 z-20 ring-4 ring-crimson-brand/30'
                          : 'bg-amber-brand border-white text-white z-10'
                      }`}
                    >
                      {pin.number}
                    </button>
                  );
                })}
            </div>
          ) : (
            <div className="aspect-[4/3] rounded-xl border border-dashed border-sand-strong bg-parchment/70 flex flex-col items-center justify-center gap-3 p-6 text-center">
              <MapPin className="w-10 h-10 text-ink-soft opacity-50" />
              <p className="text-sm font-medium text-ink">No map artwork attached yet.</p>
              <p className="text-xs text-ink-muted">
                Use <strong>Upload Image</strong> or <strong>Generate Art</strong> in the toolbar above.
              </p>
            </div>
          )}
        </div>

        {/* Pin Inspector & Legend */}
        <aside className="space-y-4">
          {selectedPin && showPins && (
            <div className="rounded-2xl border border-amber-brand/45 bg-cream p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-crimson-brand text-white text-xs font-bold">
                    {selectedPin.number}
                  </span>
                  <h2 className="font-display font-semibold text-base text-ink">Edit Pin</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPinId(null)}
                  className="p-1 text-ink-muted hover:text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-ink-soft mb-1">
                    #
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={selectedPin.number}
                    onChange={(e) =>
                      updatePin(selectedPin.id, { number: Math.max(1, Number(e.target.value) || 1) })
                    }
                    className="w-full rounded-lg border border-sand bg-white px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-[10px] font-bold uppercase text-ink-soft mb-1">
                    Label
                  </label>
                  <input
                    type="text"
                    value={selectedPin.label}
                    onChange={(e) => updatePin(selectedPin.id, { label: e.target.value })}
                    className="w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-ink-soft mb-1">
                  DM Notes
                </label>
                <textarea
                  rows={3}
                  value={selectedPin.notes}
                  onChange={(e) => updatePin(selectedPin.id, { notes: e.target.value })}
                  placeholder="Read-aloud clues, traps, or encounter triggers..."
                  className="w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-ink-soft mb-1">
                  Linked Entity
                </label>
                <select
                  value={selectedPin.linkedEntitySlug}
                  onChange={(e) =>
                    updatePin(selectedPin.id, { linkedEntitySlug: e.target.value })
                  }
                  className="w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="">— None —</option>
                  {allLinkableDocs.map((doc) => (
                    <option key={`${doc.category}/${doc.slug}`} value={doc.slug}>
                      [{doc.category}] {doc.displayTitle}
                    </option>
                  ))}
                </select>
                {linkedDoc && (
                  <Link
                    href={`/editor/${linkedDoc.category}/${linkedDoc.slug}`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-deep hover:underline mt-1.5"
                  >
                    Open {linkedDoc.displayTitle} <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-sand/60">
                <span className="text-[10px] font-mono text-ink-soft">
                  ({selectedPin.xPercent.toFixed(1)}%, {selectedPin.yPercent.toFixed(1)}%)
                </span>
                <button
                  type="button"
                  onClick={() => removePin(selectedPin.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-crimson-brand hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove Pin
                </button>
              </div>
            </div>
          )}

          {/* Pin Legend */}
          <div className="rounded-2xl border border-sand bg-cream p-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              {showPins ? `DM Key Legend (${map.pins.length})` : 'Player View Active'}
            </h2>
            {!showPins ? (
              <p className="text-xs text-ink-muted leading-relaxed">
                Pins are hidden so you can show this map to players or print a clean tabletop
                battlemap.
              </p>
            ) : map.pins.length === 0 ? (
              <p className="text-xs text-ink-soft">
                Click <strong>Drop Pin</strong> and tap anywhere on the map to add your first marker.
              </p>
            ) : (
              <div className="space-y-2">
                {[...map.pins]
                  .sort((a, b) => a.number - b.number)
                  .map((pin) => {
                    const target = allLinkableDocs.find((d) => d.slug === pin.linkedEntitySlug);
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => setSelectedPinId(pin.id)}
                        className={`w-full text-left rounded-xl border p-2.5 flex items-start gap-2.5 transition-colors ${
                          selectedPinId === pin.id
                            ? 'border-amber-brand/50 bg-amber-soft/35'
                            : 'border-sand/70 bg-parchment/60 hover:bg-linen'
                        }`}
                      >
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-brand text-white text-[11px] font-bold">
                          {pin.number}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-ink truncate">{pin.label}</div>
                          {pin.notes && (
                            <p className="text-[11px] text-ink-muted line-clamp-2 mt-0.5">
                              {pin.notes}
                            </p>
                          )}
                          {target && (
                            <span className="inline-block mt-1 rounded bg-white border border-sand px-1.5 py-0.5 text-[10px] font-medium text-amber-deep">
                              → {target.displayTitle}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

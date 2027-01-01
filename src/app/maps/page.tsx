'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Compass,
  Grid3X3,
  Map as MapIcon,
  MapPin,
  Plus,
  Printer,
  Upload,
  X,
} from 'lucide-react';
import { worldFetch } from '@/lib/world-fetch';
import { useCampaign } from '@/components/CampaignProvider';
import { BattlemapGridOverlay } from '@/components/BattlemapGridOverlay';
import type { MapArtMode, MapKind } from '@/lib/campaign/types';
import {
  BATTLEMAP_ENVIRONMENTS,
  BATTLEMAP_FEATURE_CHIPS,
  BATTLEMAP_SIZE_PRESETS,
  formatCm,
} from '@/lib/maps/grid';

export default function MapsPage() {
  const { index, activeWorldId, loading, refresh, showToast } = useCampaign();
  const router = useRouter();

  const [filterKind, setFilterKind] = useState<'all' | MapKind>('all');
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<MapKind>('battlemap');
  const [artMode, setArtMode] = useState<MapArtMode>('color');
  const [environment, setEnvironment] = useState('dungeon-room');
  const [description, setDescription] = useState('');
  const [parentMapSlug, setParentMapSlug] = useState('');
  const [columns, setColumns] = useState(10);
  const [rows, setRows] = useState(7);
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);

  const allMaps = useMemo(() => index?.maps ?? [], [index]);
  const overviewMaps = useMemo(
    () => allMaps.filter((m) => m.kind !== 'battlemap'),
    [allMaps]
  );
  const battlemaps = useMemo(
    () => allMaps.filter((m) => m.kind === 'battlemap'),
    [allMaps]
  );

  const visibleMaps =
    filterKind === 'all'
      ? allMaps
      : filterKind === 'overview'
        ? overviewMaps
        : battlemaps;

  const resetForm = () => {
    setTitle('');
    setKind('battlemap');
    setArtMode('color');
    setEnvironment('dungeon-room');
    setDescription('');
    setParentMapSlug('');
    setColumns(10);
    setRows(7);
    setImageUrl('');
  };

  const appendChip = (chip: string) => {
    setDescription((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return chip;
      if (trimmed.toLowerCase().includes(chip.toLowerCase())) return trimmed;
      return `${trimmed}, ${chip}`;
    });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (title.trim()) formData.append('slug', `${title.trim()}-kaart`);
      const res = await worldFetch('/api/assets/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Uploaden mislukt.');
      setImageUrl(data.url);
      showToast('Plattegrond geüpload!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Uploaden mislukt.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const safeCols = Math.min(40, Math.max(3, Math.round(columns) || 10));
      const safeRows = Math.min(40, Math.max(3, Math.round(rows) || 7));
      const res = await worldFetch('/api/maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          kind,
          artMode,
          environment: kind === 'battlemap' ? environment : '',
          description: description.trim(),
          parentMapSlug: kind === 'battlemap' ? parentMapSlug : '',
          image: imageUrl,
          grid:
            kind === 'battlemap'
              ? {
                  enabled: true,
                  columns: safeCols,
                  rows: safeRows,
                  cellSizeMm: 25,
                  style: 'lines',
                  color: '#1e242b',
                  opacity: artMode === 'bw' ? 0.55 : 0.35,
                  showCoordinates: false,
                  offsetXPercent: 0,
                  offsetYPercent: 0,
                  scalePercent: 100,
                }
              : { enabled: false },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Kon plattegrond niet aanmaken.');
      await refresh();
      setCreateOpen(false);
      resetForm();
      showToast(`Plattegrond aangemaakt: ${data.map.title}`);
      router.push(`/maps/${data.map.slug}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Kon plattegrond niet aanmaken.', 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-[#25526b]">
            Overzichts- &amp; Gevechtskaarten · ./campaign/{activeWorldId ? `worlds/${activeWorldId}/` : ''}maps/
          </div>
          <h1 className="font-display text-3xl font-semibold text-ink">
            Interactieve Plattegronden
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Combineer hoog-over overzichtskaarten met haarscherpe 90° gevechts- en kamerkaarten met
            Hero Kids-raster (2,5 × 2,5 cm).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep shrink-0"
        >
          <Plus className="w-4 h-4" /> Nieuwe Plattegrond
        </button>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `Alle (${allMaps.length})` },
          { key: 'overview', label: `Overzichtskaarten (${overviewMaps.length})` },
          { key: 'battlemap', label: `Gevechts- & Kamerkaarten (${battlemaps.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterKind(tab.key as 'all' | MapKind)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filterKind === tab.key
                ? 'bg-cream border-amber-brand/50 text-amber-deep shadow-xs'
                : 'bg-linen/60 border-sand text-ink-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && !index ? (
        <div className="h-64 rounded-2xl bg-linen animate-pulse" />
      ) : visibleMaps.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sand-strong bg-cream p-10 text-center space-y-3">
          <Grid3X3 className="w-9 h-9 mx-auto text-ink-soft opacity-50" />
          <p className="text-sm font-medium text-ink">
            {filterKind === 'battlemap'
              ? 'Nog geen gevechts- of kamerkaarten.'
              : 'Nog geen plattegronden in deze categorie.'}
          </p>
          <button
            type="button"
            onClick={() => {
              if (filterKind === 'overview') setKind('overview');
              else setKind('battlemap');
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-xs font-semibold text-white hover:bg-amber-deep"
          >
            <Plus className="w-3.5 h-3.5" /> Maak je eerste kaart
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleMaps.map((map) => {
            const isBattlemap = map.kind === 'battlemap';
            const parentMap = map.parentMapSlug
              ? allMaps.find((m) => m.slug === map.parentMapSlug)
              : null;
            return (
              <div
                key={map.slug}
                className="rounded-2xl border border-sand bg-cream overflow-hidden hover:border-sand-strong hover:shadow-md transition-all flex flex-col"
              >
                <Link
                  href={`/maps/${map.slug}`}
                  className="relative aspect-[4/3] bg-linen overflow-hidden block"
                >
                  {map.image ? (
                    <div className="relative h-full w-full">
                      <img
                        src={map.image}
                        alt={map.title}
                        className="h-full w-full object-cover"
                        style={
                          map.artMode === 'bw'
                            ? { filter: 'grayscale(100%) contrast(1.18) brightness(1.1)' }
                            : undefined
                        }
                      />
                      {map.grid?.enabled && (
                        <BattlemapGridOverlay
                          grid={{ ...map.grid, showCoordinates: false, opacity: Math.min(0.45, map.grid.opacity) }}
                          printBw={map.artMode === 'bw'}
                        />
                      )}
                    </div>
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-ink-soft gap-2">
                      {isBattlemap ? (
                        <Grid3X3 className="w-10 h-10 opacity-40" />
                      ) : (
                        <MapIcon className="w-10 h-10 opacity-40" />
                      )}
                      <span className="text-xs">Nog geen kaartafbeelding</span>
                    </div>
                  )}

                  <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${
                        isBattlemap
                          ? 'bg-emerald-soft/95 border-emerald-brand/35 text-emerald-brand'
                          : 'bg-indigo-soft/95 border-indigo-brand/35 text-indigo-brand'
                      }`}
                    >
                      {isBattlemap ? (
                        <>
                          <Grid3X3 className="w-3 h-3" />
                          Gevechtskaart · {map.grid.columns}×{map.grid.rows}
                        </>
                      ) : (
                        <>
                          <Compass className="w-3 h-3" />
                          Overzichtskaart
                        </>
                      )}
                    </span>
                    {map.artMode === 'bw' && (
                      <span className="rounded-full bg-cream/95 border border-ink/30 px-2 py-0.5 text-[10px] font-bold text-ink shadow-xs">
                        Z/W
                      </span>
                    )}
                  </div>

                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-cream/95 border border-sand px-2.5 py-1 text-xs font-semibold text-ink shadow-xs">
                    <MapPin className="w-3.5 h-3.5 text-amber-brand" /> {map.pins.length} pinnen
                  </span>
                </Link>

                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <Link
                      href={`/maps/${map.slug}`}
                      className="font-display text-xl font-semibold text-ink hover:text-amber-deep truncate block"
                    >
                      {map.title}
                    </Link>
                    <div className="flex items-center gap-2 flex-wrap text-[11px] text-ink-soft">
                      <span className="font-mono">./campaign/{activeWorldId ? `worlds/${activeWorldId}/` : ''}maps/{map.slug}.yaml</span>
                      {parentMap && (
                        <Link
                          href={`/maps/${parentMap.slug}`}
                          className="rounded-full bg-indigo-soft/60 border border-indigo-brand/25 px-2 py-0.5 text-[10px] font-semibold text-indigo-brand hover:underline"
                        >
                          Onderdeel van: {parentMap.title}
                        </Link>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/print?mode=map&slug=${map.slug}&layer=dm`}
                      className="rounded-xl border border-sand bg-parchment p-2 text-ink-muted hover:text-ink hover:bg-linen"
                      title="Print plattegrond"
                    >
                      <Printer className="w-4 h-4" />
                    </Link>
                    <Link
                      href={`/maps/${map.slug}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink/85"
                    >
                      Openen <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[2px] p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl border border-sand bg-cream shadow-2xl overflow-hidden my-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-sand bg-linen/60">
              <h2 className="font-display text-lg font-semibold text-ink">Nieuwe Plattegrond</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg text-ink-muted hover:bg-sand/50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
              {/* Step 1: Map Kind */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Kaarttype kiezen
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setKind('battlemap')}
                    className={`text-left rounded-xl border p-3.5 transition-all space-y-1 ${
                      kind === 'battlemap'
                        ? 'border-emerald-brand bg-emerald-soft/45 ring-2 ring-emerald-brand/20'
                        : 'border-sand bg-parchment/50 hover:bg-linen'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-ink">
                      <Grid3X3 className="w-4 h-4 text-emerald-brand" />
                      Gevechts- / Kamerkaart
                    </div>
                    <p className="text-[11px] text-ink-muted leading-snug">
                      90° recht van bovenaf met haarscherp raster (2,5 × 2,5 cm) voor Hero
                      Kids-gevechten en miniaturen.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setKind('overview')}
                    className={`text-left rounded-xl border p-3.5 transition-all space-y-1 ${
                      kind === 'overview'
                        ? 'border-indigo-brand bg-indigo-soft/45 ring-2 ring-indigo-brand/20'
                        : 'border-sand bg-parchment/50 hover:bg-linen'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-ink">
                      <Compass className="w-4 h-4 text-indigo-brand" />
                      Overzichtskaart (Hoog-over)
                    </div>
                    <p className="text-[11px] text-ink-muted leading-snug">
                      Dorp, regio of heel kasteel met locaties en pinnen die kunnen doorlinken naar
                      losse kamerkaarten.
                    </p>
                  </button>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted mb-1">
                  Titel
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    kind === 'battlemap'
                      ? 'bijv. Herbergkelder vol Ratten'
                      : 'bijv. De Fluisterende Vallei'
                  }
                  className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink"
                />
              </div>

              {/* Battlemap-specific controls */}
              {kind === 'battlemap' && (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <label className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                        Rasterformaat (2,5 cm per vak)
                      </label>
                      <span className="text-[11px] font-mono text-emerald-brand font-semibold">
                        {formatCm(columns * 25)} × {formatCm(rows * 25)} cm
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {BATTLEMAP_SIZE_PRESETS.map((preset) => {
                        const active = columns === preset.columns && rows === preset.rows;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setColumns(preset.columns);
                              setRows(preset.rows);
                            }}
                            title={preset.hint}
                            className={`rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                              active
                                ? 'bg-emerald-soft border-emerald-brand text-emerald-brand font-bold'
                                : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                            }`}
                          >
                            <div className="text-xs leading-none">
                              {preset.columns}×{preset.rows}
                            </div>
                            <div className="text-[9.5px] opacity-80 mt-0.5">{preset.label}</div>
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-ink-soft mb-0.5">
                          Kolommen (breedte)
                        </label>
                        <input
                          type="number"
                          min={3}
                          max={40}
                          value={columns}
                          onChange={(e) =>
                            setColumns(Math.min(40, Math.max(3, Number(e.target.value) || 3)))
                          }
                          className="w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-ink-soft mb-0.5">
                          Rijen (hoogte)
                        </label>
                        <input
                          type="number"
                          min={3}
                          max={40}
                          value={rows}
                          onChange={(e) =>
                            setRows(Math.min(40, Math.max(3, Number(e.target.value) || 3)))
                          }
                          className="w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted mb-1">
                        Omgeving
                      </label>
                      <select
                        value={environment}
                        onChange={(e) => setEnvironment(e.target.value)}
                        className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-xs text-ink"
                      >
                        {BATTLEMAP_ENVIRONMENTS.map((env) => (
                          <option key={env.id} value={env.id}>
                            {env.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted mb-1">
                        Onderdeel van overzichtskaart
                      </label>
                      <select
                        value={parentMapSlug}
                        onChange={(e) => setParentMapSlug(e.target.value)}
                        className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-xs text-ink"
                      >
                        <option value="">— Losse kamerkaart —</option>
                        {overviewMaps.map((om) => (
                          <option key={om.slug} value={om.slug}>
                            {om.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* Art mode (color vs ink-friendly B&W) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Tekenstijl (ook voor printen)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setArtMode('color')}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      artMode === 'color'
                        ? 'bg-amber-soft border-amber-brand text-amber-deep'
                        : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                    }`}
                  >
                    Campagne-kleur (Aquarel)
                  </button>
                  <button
                    type="button"
                    onClick={() => setArtMode('bw')}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      artMode === 'bw'
                        ? 'bg-ink border-ink text-white'
                        : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                    }`}
                  >
                    Zwart-wit Lijnkunst (Printvriendelijk)
                  </button>
                </div>
              </div>

              {/* Description + Obstacle Chips */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Korte omschrijving &amp; obstakels (voor AI-prompt)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    kind === 'battlemap'
                      ? 'bijv. Kleine kelder met trap linksboven, twee rijen wijnvaten en een geheim luik...'
                      : 'bijv. Groen heuvellandschap met een kronkelende rivier, dorpje en oud kasteel...'
                  }
                  className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-xs text-ink"
                />
                {kind === 'battlemap' && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {BATTLEMAP_FEATURE_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => appendChip(chip)}
                        className="rounded-full border border-sand bg-parchment px-2.5 py-0.5 text-[10.5px] font-medium text-ink-muted hover:border-amber-brand/50 hover:text-amber-deep"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Afbeelding uploaden (optioneel — of genereer straks met AI)
                </label>
                <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-sand-strong bg-parchment/60 px-4 py-3 text-xs font-semibold text-ink-muted hover:border-amber-brand cursor-pointer">
                  <Upload className="w-4 h-4" />
                  {uploading
                    ? 'Uploaden...'
                    : imageUrl
                      ? 'Vervang afbeelding'
                      : 'Kies PNG / JPG / WebP'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleUpload}
                  />
                </label>
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Voorbeeld plattegrond"
                    className="h-28 w-full object-cover rounded-xl border border-sand"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-sand/60">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-ink-muted hover:bg-linen"
                >
                  Annuleren
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep disabled:opacity-60"
                >
                  {creating ? 'Aanmaken...' : 'Aanmaken & Openen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

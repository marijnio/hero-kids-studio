'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Compass,
  Copy,
  Crosshair,
  ExternalLink,
  Eye,
  EyeOff,
  Grid3X3,
  MapPin,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORY_LABELS } from '@/lib/campaign/paths';
import type {
  MapArtMode,
  MapDocument,
  MapGrid,
  MapGridStyle,
  MapKind,
  MapPin as MapPinType,
} from '@/lib/campaign/types';
import {
  BATTLEMAP_ENVIRONMENTS,
  BATTLEMAP_FEATURE_CHIPS,
  BATTLEMAP_SIZE_PRESETS,
  cellCenterToPercent,
  computePrintTiles,
  formatCm,
  percentToCell,
} from '@/lib/maps/grid';
import { worldFetch } from '@/lib/world-fetch';
import { BattlemapGridOverlay } from './BattlemapGridOverlay';
import { useCampaign } from './CampaignProvider';
import { CopyToWorldModal } from './CopyToWorldModal';
import { EntityArtActions } from './EntityArtActions';

type SidebarTab = 'pins' | 'grid' | 'ai';

const GRID_COLOR_SWATCHES = [
  { label: 'Donker inkt', value: '#1e242b' },
  { label: 'Warm bruin', value: '#5c4028' },
  { label: 'Wit', value: '#ffffff' },
  { label: 'Barnsteen', value: '#b86b1f' },
];

export function MapPinboardClient({ slug }: { slug: string }) {
  const router = useRouter();
  const { index, activeWorldId, refresh, showToast } = useCampaign();

  const [map, setMap] = useState<MapDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPins, setShowPins] = useState(true);
  const [addMode, setAddMode] = useState(false);
  const [rangeMode, setRangeMode] = useState(false);
  const [rangeOrigin, setRangeOrigin] = useState<{ col: number; row: number; coord: string } | null>(
    null
  );
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('pins');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [creatingChildMap, setCreatingChildMap] = useState(false);
  const [copyModalOpen, setCopyModalOpen] = useState(false);
  const [imageCacheBust, setImageCacheBust] = useState(0);

  useEffect(() => {
    let cancelled = false;
    worldFetch(`/api/maps/${slug}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Plattegrond niet gevonden.');
        if (!cancelled) {
          setMap(data.map);
          setDirty(false);
          setError(null);
          if (data.map.kind === 'battlemap' && !data.map.image) {
            setSidebarTab('ai');
          }
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Kon plattegrond niet laden.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, activeWorldId]);

  const handleSave = async (overrideMap?: MapDocument) => {
    const target = overrideMap ?? map;
    if (!target) return;
    setSaving(true);
    try {
      const res = await worldFetch(`/api/maps/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: target.title,
          kind: target.kind,
          artMode: target.artMode,
          description: target.description,
          environment: target.environment,
          parentMapSlug: target.parentMapSlug,
          image: target.image,
          grid: target.grid,
          pins: target.pins,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Opslaan mislukt.');
      setMap(data.map);
      setDirty(false);
      await refresh();
      showToast(`Opgeslagen: maps/${slug}.yaml`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Opslaan mislukt.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMap = async () => {
    if (!confirm(`Plattegrond "${map?.title}" verwijderen?`)) return;
    try {
      const res = await worldFetch(`/api/maps/${slug}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Verwijderen mislukt.');
      await refresh();
      showToast(`Plattegrond ${slug}.yaml verwijderd`, 'info');
      router.push('/maps');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Verwijderen mislukt.', 'error');
    }
  };

  const updateMap = (patch: Partial<MapDocument>) => {
    if (!map) return;
    setMap({ ...map, ...patch });
    setDirty(true);
  };

  const updateGrid = (patch: Partial<MapGrid>) => {
    if (!map) return;
    setMap({ ...map, grid: { ...map.grid, ...patch } });
    setDirty(true);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!map) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rawX = Math.min(99.5, Math.max(0.5, ((e.clientX - rect.left) / rect.width) * 100));
    const rawY = Math.min(99.5, Math.max(0.5, ((e.clientY - rect.top) / rect.height) * 100));

    if (rangeMode && map.grid.enabled) {
      const cell = percentToCell(rawX, rawY, map.grid.columns, map.grid.rows);
      setRangeOrigin((prev) => (prev && prev.coord === cell.coord ? null : cell));
      return;
    }

    if (!addMode) return;

    let xPercent = Math.round(rawX * 10) / 10;
    let yPercent = Math.round(rawY * 10) / 10;
    let gridCell = '';

    if (map.grid.enabled && snapToGrid) {
      const cell = percentToCell(rawX, rawY, map.grid.columns, map.grid.rows);
      const center = cellCenterToPercent(cell.col, cell.row, map.grid.columns, map.grid.rows);
      xPercent = center.xPercent;
      yPercent = center.yPercent;
      gridCell = cell.coord;
    } else if (map.grid.enabled) {
      gridCell = percentToCell(rawX, rawY, map.grid.columns, map.grid.rows).coord;
    }

    const nextNumber = map.pins.reduce((max, p) => Math.max(max, p.number), 0) + 1;

    const newPin: MapPinType = {
      id: `pin-${Date.now()}`,
      number: nextNumber,
      xPercent: Math.min(99, Math.max(1, xPercent)),
      yPercent: Math.min(99, Math.max(1, yPercent)),
      label: `Ontmoeting #${nextNumber}`,
      notes: '',
      linkedEntitySlug: '',
      linkedMapSlug: '',
      gridCell,
    };

    setMap({ ...map, pins: [...map.pins, newPin] });
    setSelectedPinId(newPin.id);
    setSidebarTab('pins');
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

  const handleCreateChildBattlemap = async (pin: MapPinType) => {
    if (!map) return;
    setCreatingChildMap(true);
    try {
      const res = await worldFetch('/api/maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: pin.label || `${map.title} - Kamer ${pin.number}`,
          kind: 'battlemap',
          artMode: map.artMode,
          description: pin.notes || '',
          environment: 'dungeon-room',
          parentMapSlug: map.slug,
          grid: {
            enabled: true,
            columns: 10,
            rows: 7,
            cellSizeMm: 25,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Kon kamerkaart niet aanmaken.');

      const updatedMap: MapDocument = {
        ...map,
        pins: map.pins.map((p) =>
          p.id === pin.id ? { ...p, linkedMapSlug: data.map.slug } : p
        ),
      };
      setMap(updatedMap);
      await handleSave(updatedMap);
      showToast(`Kamerkaart aangemaakt: ${data.map.title}`);
      router.push(`/maps/${data.map.slug}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Kon kamerkaart niet aanmaken.', 'error');
    } finally {
      setCreatingChildMap(false);
    }
  };

  const appendDescriptionChip = (chip: string) => {
    if (!map) return;
    const trimmed = map.description.trim();
    if (trimmed.toLowerCase().includes(chip.toLowerCase())) return;
    updateMap({ description: trimmed ? `${trimmed}, ${chip}` : chip });
  };

  const selectedPin = map?.pins.find((p) => p.id === selectedPinId) ?? null;
  const allLinkableDocs = (index?.docs ?? []).filter((d) => d.category !== 'rules');
  const otherMaps = (index?.maps ?? []).filter((m) => m.slug !== slug);
  const overviewMapOptions = otherMaps.filter((m) => m.kind !== 'battlemap');
  const linkedDoc = selectedPin?.linkedEntitySlug
    ? allLinkableDocs.find((d) => d.slug === selectedPin.linkedEntitySlug)
    : null;
  const linkedMap = selectedPin?.linkedMapSlug
    ? otherMaps.find((m) => m.slug === selectedPin.linkedMapSlug)
    : null;
  const parentMap = map?.parentMapSlug
    ? (index?.maps ?? []).find((m) => m.slug === map.parentMapSlug)
    : null;

  const displayImageSrc = map?.image
    ? imageCacheBust
      ? `${map.image.split('?')[0]}?v=${imageCacheBust}`
      : map.image
    : '';

  const a4TilePreview = map
    ? computePrintTiles(map.grid, 'a4', 'auto')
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
          <h1 className="font-display text-xl font-semibold">Plattegrond niet beschikbaar</h1>
          <p className="text-sm mt-1">{error}</p>
        </div>
        <Link href="/maps" className="text-sm font-semibold text-amber-deep hover:underline">
          ← Terug naar Plattegronden
        </Link>
      </div>
    );
  }

  const isBattlemap = map.kind === 'battlemap';

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-5 space-y-4">
      <header className="rounded-2xl border border-sand bg-cream px-4 py-3 flex flex-col gap-3 shadow-xs">
        <div className="flex items-start gap-3 min-w-0">
          <Link
            href="/maps"
            className="rounded-xl border border-sand bg-parchment p-2 text-ink-muted hover:text-ink hover:bg-linen shrink-0 mt-0.5"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0 flex-1 space-y-1">
            {parentMap && (
              <Link
                href={`/maps/${parentMap.slug}`}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-brand hover:underline"
              >
                ← Terug naar {parentMap.title}
              </Link>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="text"
                value={map.title}
                onChange={(e) => updateMap({ title: e.target.value })}
                className="font-display text-xl font-semibold text-ink bg-transparent border-b border-transparent focus:border-amber-brand focus:outline-none min-w-[200px] flex-1"
              />
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold shrink-0 ${
                  isBattlemap
                    ? 'bg-emerald-soft border-emerald-brand/35 text-emerald-brand'
                    : 'bg-indigo-soft border-indigo-brand/35 text-indigo-brand'
                }`}
              >
                {isBattlemap ? (
                  <>
                    <Grid3X3 className="w-3 h-3" />
                    Gevechtskaart · {map.grid.columns}×{map.grid.rows} (
                    {formatCm(map.grid.columns * map.grid.cellSizeMm)}×
                    {formatCm(map.grid.rows * map.grid.cellSizeMm)} cm)
                  </>
                ) : (
                  <>
                    <Compass className="w-3 h-3" /> Overzichtskaart
                  </>
                )}
              </span>
              {map.artMode === 'bw' && (
                <span className="rounded-full bg-ink text-white px-2 py-0.5 text-[10px] font-bold shrink-0">
                  Z/W lijnkunst
                </span>
              )}
              {dirty && (
                <span className="rounded-full bg-amber-soft px-2 py-0.5 text-[10px] font-bold text-amber-deep shrink-0">
                  ● Onopgeslagen
                </span>
              )}
            </div>
            <div className="text-[11px] font-mono text-ink-soft">
              ./campaign/{activeWorldId ? `worlds/${activeWorldId}/` : ''}maps/{slug}.yaml · {map.pins.length} pinnen
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setCopyModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:bg-linen"
            title="Kopieer deze plattegrond naar een andere wereld"
          >
            <Copy className="w-3.5 h-3.5" /> Kopieer
          </button>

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
            {showPins ? 'Spelleider-sleutel' : 'Spelerskaart (schoon)'}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !addMode;
              setAddMode(next);
              if (next) {
                setRangeMode(false);
                if (!showPins) setShowPins(true);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              addMode
                ? 'bg-amber-brand border-amber-brand text-white'
                : 'bg-cream border-sand text-ink hover:bg-linen'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            {addMode ? 'Klik op de kaart...' : 'Pin plaatsen'}
          </button>

          <button
            type="button"
            onClick={() => {
              const nextEnabled = !map.grid.enabled;
              updateGrid({ enabled: nextEnabled });
              if (!nextEnabled) {
                setRangeMode(false);
                setRangeOrigin(null);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              map.grid.enabled
                ? 'bg-emerald-soft border-emerald-brand/35 text-emerald-brand'
                : 'bg-cream border-sand text-ink-muted hover:text-ink hover:bg-linen'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            {map.grid.enabled ? 'Raster aan' : 'Raster uit'}
          </button>

          {map.grid.enabled && (
            <button
              type="button"
              onClick={() => {
                const next = !rangeMode;
                setRangeMode(next);
                if (next) setAddMode(false);
                else setRangeOrigin(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                rangeMode
                  ? 'bg-indigo-brand border-indigo-brand text-white'
                  : 'bg-cream border-sand text-ink hover:bg-linen'
              }`}
              title="Meet Hero Kids-bereik vanaf een vakje (Handwapen 1, Bewegen/Magie 4, Afstand 6)"
            >
              <Crosshair className="w-3.5 h-3.5" />
              {rangeMode ? 'Klik op vakje...' : 'Afstandsmeter'}
            </button>
          )}

          <EntityArtActions
            compact
            targetType="map"
            slug={slug}
            name={map.title}
            description={map.description || `${isBattlemap ? 'Encounter room' : 'Overview map'} for ${map.title}`}
            extraPayload={{
              mapKind: map.kind,
              artMode: map.artMode,
              environment: map.environment,
              gridColumns: map.grid.columns,
              gridRows: map.grid.rows,
            }}
            onImageUpdated={(url) => {
              const cleanUrl = url.split('?')[0];
              updateMap({ image: cleanUrl });
              setImageCacheBust(Date.now());
            }}
          />

          <Link
            href={`/print?mode=map&slug=${slug}&layer=${showPins ? 'dm' : 'player'}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:bg-linen"
          >
            <Printer className="w-3.5 h-3.5" /> Print {showPins ? 'Sleutelkaart' : 'Spelerskaart'}
          </Link>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-deep disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" /> {saving ? 'Opslaan...' : 'Opslaan'}
          </button>

          <button
            type="button"
            onClick={handleDeleteMap}
            className="rounded-xl border border-sand bg-cream p-1.5 text-ink-muted hover:text-crimson-brand hover:border-crimson-brand/40"
            title="Verwijder plattegrond"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Map Canvas */}
        <div className="lg:col-span-2 rounded-2xl border border-sand bg-cream p-3 shadow-xs space-y-2">
          {displayImageSrc ? (
            <div
              onClick={handleCanvasClick}
              style={
                map.grid.enabled
                  ? { aspectRatio: `${map.grid.columns} / ${map.grid.rows}` }
                  : undefined
              }
              className={`relative w-full overflow-hidden rounded-xl border border-sand select-none bg-white ${
                addMode || rangeMode ? 'cursor-crosshair ring-2 ring-amber-brand/50' : ''
              }`}
            >
              <img
                src={displayImageSrc}
                alt={map.title}
                draggable={false}
                className={
                  map.grid.enabled ? 'w-full h-full object-cover block' : 'w-full h-auto block'
                }
                style={{
                  transform: map.grid.enabled
                    ? `translate(${map.grid.offsetXPercent}%, ${map.grid.offsetYPercent}%) scale(${
                        map.grid.scalePercent / 100
                      })`
                    : undefined,
                  transformOrigin: 'center center',
                  filter:
                    map.artMode === 'bw'
                      ? 'grayscale(100%) contrast(1.18) brightness(1.1)'
                      : undefined,
                }}
              />

              {map.grid.enabled && (
                <BattlemapGridOverlay
                  grid={map.grid}
                  printBw={map.artMode === 'bw'}
                  rangeOrigin={rangeMode ? rangeOrigin : null}
                />
              )}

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
                        setSidebarTab('pins');
                      }}
                      style={{
                        left: `${pin.xPercent}%`,
                        top: `${pin.yPercent}%`,
                      }}
                      title={`#${pin.number}${pin.gridCell ? ` (${pin.gridCell})` : ''}: ${pin.label}`}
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
            <div
              style={
                map.grid.enabled
                  ? { aspectRatio: `${map.grid.columns} / ${map.grid.rows}` }
                  : undefined
              }
              className={`relative rounded-xl border border-dashed border-sand-strong bg-parchment/70 flex flex-col items-center justify-center gap-3 p-6 text-center overflow-hidden ${
                map.grid.enabled ? 'w-full' : 'aspect-[4/3]'
              }`}
            >
              {map.grid.enabled && <BattlemapGridOverlay grid={map.grid} />}
              <div className="relative z-10 bg-cream/90 backdrop-blur-xs rounded-2xl border border-sand px-5 py-4 space-y-2 max-w-sm shadow-xs">
                {isBattlemap ? (
                  <Grid3X3 className="w-8 h-8 mx-auto text-emerald-brand" />
                ) : (
                  <MapPin className="w-8 h-8 mx-auto text-ink-soft" />
                )}
                <p className="text-sm font-semibold text-ink">Nog geen kaartafbeelding gekoppeld.</p>
                <p className="text-xs text-ink-muted">
                  Vul rechts bij <strong>Kaart &amp; AI</strong> de omschrijving in en klik op{' '}
                  <strong>Genereer Illustratie</strong> (of upload een eigen afbeelding).
                </p>
              </div>
            </div>
          )}

          {rangeMode && map.grid.enabled && (
            <div className="rounded-xl border border-indigo-brand/30 bg-indigo-soft/45 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-indigo-brand">
                  {rangeOrigin
                    ? `Bereik vanaf ${rangeOrigin.coord}:`
                    : 'Klik op een vakje om het Hero Kids-bereik te tonen.'}
                </span>
                <span className="inline-flex items-center gap-1 text-ink-muted">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-brand/60" />
                  Handwapen (1)
                </span>
                <span className="inline-flex items-center gap-1 text-ink-muted">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-brand/50" />
                  Bewegen / Magie (4)
                </span>
                <span className="inline-flex items-center gap-1 text-ink-muted">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm bg-indigo-brand/45" />
                  Afstand (6)
                </span>
              </div>
              {rangeOrigin && (
                <button
                  type="button"
                  onClick={() => setRangeOrigin(null)}
                  className="text-[11px] font-semibold text-indigo-brand hover:underline"
                >
                  Wissen
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar with 3 Tabs */}
        <aside className="space-y-4">
          <div className="grid grid-cols-3 gap-1 rounded-2xl border border-sand bg-linen/70 p-1">
            {[
              { id: 'pins' as const, label: `Pinnen (${map.pins.length})`, Icon: MapPin },
              { id: 'grid' as const, label: 'Raster', Icon: Grid3X3 },
              { id: 'ai' as const, label: 'Kaart & AI', Icon: Sparkles },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSidebarTab(id)}
                className={`inline-flex items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-bold transition-colors ${
                  sidebarTab === id
                    ? 'bg-cream text-amber-deep shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          {/* Tab 1: Pins & Legend */}
          {sidebarTab === 'pins' && (
            <div className="space-y-4">
              {selectedPin && showPins && (
                <div className="rounded-2xl border border-amber-brand/45 bg-cream p-4 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-crimson-brand text-white text-xs font-bold">
                        {selectedPin.number}
                      </span>
                      <h2 className="font-display font-semibold text-base text-ink">
                        Pin bewerken
                      </h2>
                      {selectedPin.gridCell && map.grid.enabled && (
                        <span className="rounded bg-emerald-soft px-1.5 py-0.5 text-[10px] font-mono font-bold text-emerald-brand">
                          {selectedPin.gridCell}
                        </span>
                      )}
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
                          updatePin(selectedPin.id, {
                            number: Math.max(1, Number(e.target.value) || 1),
                          })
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
                      Spelleider-notities
                    </label>
                    <textarea
                      rows={3}
                      value={selectedPin.notes}
                      onChange={(e) => updatePin(selectedPin.id, { notes: e.target.value })}
                      placeholder="Voorleeshints, vallen of ontmoetingen..."
                      className="w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-ink-soft mb-1">
                      Gekoppeld onderdeel
                    </label>
                    <select
                      value={selectedPin.linkedEntitySlug}
                      onChange={(e) =>
                        updatePin(selectedPin.id, { linkedEntitySlug: e.target.value })
                      }
                      className="w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="">— Geen —</option>
                      {allLinkableDocs.map((doc) => (
                        <option key={`${doc.category}/${doc.slug}`} value={doc.slug}>
                          [{CATEGORY_LABELS[doc.category]}] {doc.displayTitle}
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

                  {/* Link to a child room / battlemap */}
                  <div className="space-y-1.5 pt-1 border-t border-sand/60">
                    <label className="block text-[10px] font-bold uppercase text-ink-soft">
                      Gekoppelde kamerkaart
                    </label>
                    <select
                      value={selectedPin.linkedMapSlug || ''}
                      onChange={(e) =>
                        updatePin(selectedPin.id, { linkedMapSlug: e.target.value })
                      }
                      className="w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="">— Geen kaart gekoppeld —</option>
                      {otherMaps.map((m) => (
                        <option key={m.slug} value={m.slug}>
                          [{m.kind === 'battlemap' ? 'Gevechtskaart' : 'Overzicht'}] {m.title}
                        </option>
                      ))}
                    </select>
                    {linkedMap ? (
                      <Link
                        href={`/maps/${linkedMap.slug}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-brand hover:underline"
                      >
                        Open {linkedMap.title} <ExternalLink className="w-3 h-3" />
                      </Link>
                    ) : (
                      !isBattlemap && (
                        <button
                          type="button"
                          onClick={() => handleCreateChildBattlemap(selectedPin)}
                          disabled={creatingChildMap}
                          className="w-full mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-brand/40 bg-emerald-soft px-3 py-2 text-xs font-semibold text-emerald-brand hover:bg-emerald-brand hover:text-white transition-colors disabled:opacity-60"
                        >
                          <Grid3X3 className="w-3.5 h-3.5" />
                          {creatingChildMap
                            ? 'Kamerkaart maken...'
                            : 'Maak kamerkaart voor deze pin'}
                        </button>
                      )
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
                      <Trash2 className="w-3.5 h-3.5" /> Pin verwijderen
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-sand bg-cream p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    {showPins ? `Spelleider Legenda (${map.pins.length})` : 'Spelerskaart actief'}
                  </h2>
                  {map.grid.enabled && showPins && (
                    <label className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-ink-muted cursor-pointer">
                      <input
                        type="checkbox"
                        checked={snapToGrid}
                        onChange={(e) => setSnapToGrid(e.target.checked)}
                        className="rounded border-sand accent-emerald-brand"
                      />
                      Klik op vakje
                    </label>
                  )}
                </div>

                {!showPins ? (
                  <p className="text-xs text-ink-muted leading-relaxed">
                    De pinnen zijn verborgen zodat je deze kaart schoon aan de spelers kunt tonen of
                    printen.
                  </p>
                ) : map.pins.length === 0 ? (
                  <p className="text-xs text-ink-soft">
                    Klik op <strong>Pin plaatsen</strong> en tik ergens op de kaart om je eerste
                    markering toe te voegen.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {[...map.pins]
                      .sort((a, b) => a.number - b.number)
                      .map((pin) => {
                        const target = allLinkableDocs.find((d) => d.slug === pin.linkedEntitySlug);
                        const targetMap = otherMaps.find((m) => m.slug === pin.linkedMapSlug);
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
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-ink truncate">
                                  {pin.label}
                                </span>
                                {pin.gridCell && map.grid.enabled && (
                                  <span className="rounded bg-emerald-soft px-1 text-[9.5px] font-mono font-bold text-emerald-brand shrink-0">
                                    {pin.gridCell}
                                  </span>
                                )}
                              </div>
                              {pin.notes && (
                                <p className="text-[11px] text-ink-muted line-clamp-2 mt-0.5">
                                  {pin.notes}
                                </p>
                              )}
                              <div className="flex flex-wrap gap-1 mt-1">
                                {target && (
                                  <span className="inline-block rounded bg-white border border-sand px-1.5 py-0.5 text-[10px] font-medium text-amber-deep">
                                    → {target.displayTitle}
                                  </span>
                                )}
                                {targetMap && (
                                  <span className="inline-block rounded bg-emerald-soft border border-emerald-brand/25 px-1.5 py-0.5 text-[10px] font-medium text-emerald-brand">
                                    Kaart: {targetMap.title}
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Grid & Alignment */}
          {sidebarTab === 'grid' && (
            <div className="rounded-2xl border border-sand bg-cream p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-base text-ink">
                  Raster &amp; Uitlijning
                </h2>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={map.grid.enabled}
                    onChange={(e) => updateGrid({ enabled: e.target.checked })}
                    className="rounded border-sand accent-emerald-brand"
                  />
                  Toon raster
                </label>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[10px] font-bold uppercase text-ink-soft">
                  Snelle formaten
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {BATTLEMAP_SIZE_PRESETS.map((preset) => {
                    const active =
                      map.grid.columns === preset.columns && map.grid.rows === preset.rows;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          updateGrid({
                            enabled: true,
                            columns: preset.columns,
                            rows: preset.rows,
                          })
                        }
                        title={preset.hint}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-emerald-soft border-emerald-brand text-emerald-brand'
                            : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                        }`}
                      >
                        {preset.columns}×{preset.rows}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-ink-soft mb-1">
                    Kolommen
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={40}
                    value={map.grid.columns}
                    onChange={(e) =>
                      updateGrid({
                        columns: Math.min(40, Math.max(3, Number(e.target.value) || 3)),
                      })
                    }
                    className="w-full rounded-lg border border-sand bg-white px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-ink-soft mb-1">
                    Rijen
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={40}
                    value={map.grid.rows}
                    onChange={(e) =>
                      updateGrid({
                        rows: Math.min(40, Math.max(3, Number(e.target.value) || 3)),
                      })
                    }
                    className="w-full rounded-lg border border-sand bg-white px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-ink-soft mb-1">
                    Vak (mm)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={40}
                    value={map.grid.cellSizeMm}
                    onChange={(e) =>
                      updateGrid({
                        cellSizeMm: Math.min(40, Math.max(15, Number(e.target.value) || 25)),
                      })
                    }
                    className="w-full rounded-lg border border-sand bg-white px-2 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>

              {a4TilePreview && (
                <div className="rounded-xl bg-parchment border border-sand/80 px-3 py-2 text-[11px] text-ink-muted">
                  <strong className="text-ink">Ware grootte (1:1):</strong>{' '}
                  {formatCm(a4TilePreview.totalWidthMm)} × {formatCm(a4TilePreview.totalHeightMm)}{' '}
                  cm ·{' '}
                  <span className="font-semibold text-emerald-brand">
                    {a4TilePreview.totalPages}× A4 ({a4TilePreview.orientation === 'landscape' ? 'liggend' : 'staand'})
                  </span>
                </div>
              )}

              <div className="space-y-1.5">
                <span className="block text-[10px] font-bold uppercase text-ink-soft">
                  Lijnstijl
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'lines', label: 'Volle lijn' },
                      { id: 'dashed', label: 'Stippellijn' },
                      { id: 'corners', label: 'Hoekjes +' },
                    ] as Array<{ id: MapGridStyle; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateGrid({ style: opt.id })}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        map.grid.style === opt.id
                          ? 'bg-emerald-soft border-emerald-brand text-emerald-brand'
                          : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-ink-soft">
                    Lijnkleur &amp; dekking ({Math.round(map.grid.opacity * 100)}%)
                  </span>
                  <div className="flex items-center gap-1.5">
                    {GRID_COLOR_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.value}
                        type="button"
                        onClick={() => updateGrid({ color: swatch.value })}
                        title={swatch.label}
                        className={`h-5 w-5 rounded-full border-2 ${
                          map.grid.color === swatch.value
                            ? 'border-amber-brand scale-110'
                            : 'border-sand'
                        }`}
                        style={{ backgroundColor: swatch.value }}
                      />
                    ))}
                  </div>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={0.95}
                  step={0.05}
                  value={map.grid.opacity}
                  onChange={(e) => updateGrid({ opacity: Number(e.target.value) })}
                  className="w-full accent-emerald-brand"
                />
                <label className="inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={map.grid.showCoordinates}
                    onChange={(e) => updateGrid({ showCoordinates: e.target.checked })}
                    className="rounded border-sand accent-emerald-brand"
                  />
                  Toon coördinaten (A1, B1, C2...)
                </label>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-sand/70">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-ink-soft">
                    Afbeelding uitlijnen op raster
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateGrid({ offsetXPercent: 0, offsetYPercent: 0, scalePercent: 100 })
                    }
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-amber-deep hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-ink-muted">
                    <span>Horizontaal</span>
                    <span className="font-mono">{map.grid.offsetXPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    step={0.5}
                    value={map.grid.offsetXPercent}
                    onChange={(e) => updateGrid({ offsetXPercent: Number(e.target.value) })}
                    className="w-full accent-amber-brand"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-ink-muted">
                    <span>Verticaal</span>
                    <span className="font-mono">{map.grid.offsetYPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    step={0.5}
                    value={map.grid.offsetYPercent}
                    onChange={(e) => updateGrid({ offsetYPercent: Number(e.target.value) })}
                    className="w-full accent-amber-brand"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-ink-muted">
                    <span>Zoom</span>
                    <span className="font-mono">{map.grid.scalePercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={120}
                    step={1}
                    value={map.grid.scalePercent}
                    onChange={(e) => updateGrid({ scalePercent: Number(e.target.value) })}
                    className="w-full accent-amber-brand"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Map Metadata & AI Generation */}
          {sidebarTab === 'ai' && (
            <div className="rounded-2xl border border-sand bg-cream p-4 space-y-4">
              <h2 className="font-display font-semibold text-base text-ink">
                Kaarttype &amp; AI-prompt
              </h2>

              <div className="space-y-1.5">
                <span className="block text-[10px] font-bold uppercase text-ink-soft">
                  Kaarttype
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'overview', label: 'Overzichtskaart' },
                      { id: 'battlemap', label: 'Gevechtskaart' },
                    ] as Array<{ id: MapKind; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (opt.id === 'battlemap' && !map.grid.enabled) {
                          setMap({ ...map, kind: opt.id, grid: { ...map.grid, enabled: true } });
                          setDirty(true);
                        } else {
                          updateMap({ kind: opt.id });
                        }
                      }}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        map.kind === opt.id
                          ? opt.id === 'battlemap'
                            ? 'bg-emerald-soft border-emerald-brand text-emerald-brand'
                            : 'bg-indigo-soft border-indigo-brand text-indigo-brand'
                          : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[10px] font-bold uppercase text-ink-soft">
                  Tekenstijl
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'color', label: 'Campagne-kleur' },
                      { id: 'bw', label: 'Z/W lijnkunst' },
                    ] as Array<{ id: MapArtMode; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateMap({ artMode: opt.id })}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        map.artMode === opt.id
                          ? opt.id === 'bw'
                            ? 'bg-ink border-ink text-white'
                            : 'bg-amber-soft border-amber-brand text-amber-deep'
                          : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {map.kind === 'battlemap' && (
                <div>
                  <label className="block text-[10px] font-bold uppercase text-ink-soft mb-1">
                    Omgeving
                  </label>
                  <select
                    value={map.environment}
                    onChange={(e) => updateMap({ environment: e.target.value })}
                    className="w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">— Kies omgeving —</option>
                    {BATTLEMAP_ENVIRONMENTS.map((env) => (
                      <option key={env.id} value={env.id}>
                        {env.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase text-ink-soft">
                  Omschrijving &amp; obstakels voor AI
                </label>
                <textarea
                  rows={4}
                  value={map.description}
                  onChange={(e) => updateMap({ description: e.target.value })}
                  placeholder={
                    map.kind === 'battlemap'
                      ? 'Beschrijf de kamer, deuren, vaten, water, trappen of schuilplekken...'
                      : 'Beschrijf de regio, rivieren, wegen en opvallende gebouwen...'
                  }
                  className="w-full rounded-lg border border-sand bg-white px-2.5 py-2 text-xs"
                />
                {map.kind === 'battlemap' && (
                  <div className="flex flex-wrap gap-1">
                    {BATTLEMAP_FEATURE_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => appendDescriptionChip(chip)}
                        className="rounded-full border border-sand bg-parchment px-2 py-0.5 text-[10px] font-medium text-ink-muted hover:border-amber-brand/50 hover:text-amber-deep"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-ink-soft mb-1">
                  Onderdeel van overzichtskaart
                </label>
                <select
                  value={map.parentMapSlug}
                  onChange={(e) => updateMap({ parentMapSlug: e.target.value })}
                  className="w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="">— Losse kaart —</option>
                  {overviewMapOptions.map((om) => (
                    <option key={om.slug} value={om.slug}>
                      {om.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 border-t border-sand/60 space-y-2">
                <p className="text-[11px] text-ink-muted leading-snug">
                  {map.kind === 'battlemap'
                    ? `De AI tekent een vlakke 90° plattegrond zonder eigen raster (passend bij ${map.grid.columns}×${map.grid.rows}). Daarna legt de studio exacte vakjes over de kaart.`
                    : 'De AI tekent een sfeervolle hoog-over kaart zonder tekst of raster.'}
                </p>
                <EntityArtActions
                  targetType="map"
                  slug={slug}
                  name={map.title}
                  description={map.description || map.title}
                  extraPayload={{
                    mapKind: map.kind,
                    artMode: map.artMode,
                    environment: map.environment,
                    gridColumns: map.grid.columns,
                    gridRows: map.grid.rows,
                  }}
                  onImageUpdated={(url) => {
                    const cleanUrl = url.split('?')[0];
                    updateMap({ image: cleanUrl });
                    setImageCacheBust(Date.now());
                  }}
                />
              </div>
            </div>
          )}
        </aside>
      </div>
      <CopyToWorldModal
        open={copyModalOpen}
        items={[
          {
            itemType: 'map',
            slug: map.slug,
            title: map.title,
            hasChildMaps: (index?.maps ?? []).some((m) => m.parentMapSlug === map.slug),
          },
        ]}
        onClose={() => setCopyModalOpen(false)}
      />
    </div>
  );
}

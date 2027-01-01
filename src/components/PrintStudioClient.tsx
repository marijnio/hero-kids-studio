'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  FileText,
  Grid3X3,
  Map as MapIcon,
  Minus,
  Plus,
  Printer,
  Scissors,
  Box,
} from 'lucide-react';
import type { CampaignIndex, MapDocument } from '@/lib/campaign/types';
import {
  computePrintTiles,
  formatCm,
  type PrintOrientationPreference,
} from '@/lib/maps/grid';
import {
  PAPER_CONFIGS,
  PAPER_ORDER,
  getPrintPageRule,
  type PaperSize,
} from '@/lib/print/paper';
import { useCampaign } from './CampaignProvider';
import { PrintCardsSheet } from './print/PrintCardsSheet';
import { PrintSessionSheet } from './print/PrintSessionSheet';
import { PrintStandeesSheet, type StandeeInstance } from './print/PrintStandeesSheet';
import { PrintMapSheet, type MapScaleMode } from './print/PrintMapSheet';

type PrintMode = 'cards' | 'session' | 'standees' | 'map';

function getInitialMapDefaults(map: MapDocument | null) {
  return {
    scaleMode: (map?.kind === 'battlemap' ? 'true-scale' : 'fit') as MapScaleMode,
    printBw: map?.artMode === 'bw',
    showGrid: map?.grid.enabled ?? false,
    showCoordinates: map?.grid.showCoordinates ?? false,
  };
}

function PrintStudioInner({
  index,
  initialMode,
  initialSlugsParam,
  initialSlug,
  initialLayer,
}: {
  index: CampaignIndex;
  initialMode: PrintMode;
  initialSlugsParam: string | null;
  initialSlug: string | null;
  initialLayer: 'player' | 'dm';
}) {
  const printableEntities = useMemo(
    () =>
      index.docs.filter(
        (d) =>
          d.category === 'heroes' ||
          d.category === 'npcs' ||
          d.category === 'creatures' ||
          d.category === 'items'
      ),
    [index]
  );

  const standeeCandidates = useMemo(
    () =>
      printableEntities.filter(
        (d) => d.category === 'heroes' || d.category === 'npcs' || d.category === 'creatures'
      ),
    [printableEntities]
  );

  const initialMap =
    (initialMode === 'map' && initialSlug
      ? index.maps.find((m) => m.slug === initialSlug)
      : index.maps[0]) ?? null;
  const mapDefaults = getInitialMapDefaults(initialMap);

  const [mode, setMode] = useState<PrintMode>(initialMode);
  const [paper, setPaper] = useState<PaperSize>('a4');
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => {
    if (initialSlugsParam) {
      return initialSlugsParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (initialMode === 'standees') {
      const missingMini = standeeCandidates
        .filter((d) => !d.frontmatter.has_3d_mini)
        .map((d) => d.slug);
      return missingMini.length > 0
        ? missingMini
        : standeeCandidates.slice(0, 4).map((d) => d.slug);
    }
    return printableEntities.slice(0, 9).map((d) => d.slug);
  });
  const [copiesBySlug, setCopiesBySlug] = useState<Record<string, number>>({});
  const [selectedSessionSlug, setSelectedSessionSlug] = useState<string>(() => {
    if (initialMode === 'session' && initialSlug) return initialSlug;
    return index.byCategory.sessions[0]?.slug ?? '';
  });
  const [selectedMapSlug, setSelectedMapSlug] = useState<string>(
    () => initialMap?.slug ?? ''
  );
  const [mapLayer, setMapLayer] = useState<'player' | 'dm'>(initialLayer);
  const [mapScaleMode, setMapScaleMode] = useState<MapScaleMode>(mapDefaults.scaleMode);
  const [mapPrintBw, setMapPrintBw] = useState<boolean>(mapDefaults.printBw);
  const [mapShowGrid, setMapShowGrid] = useState<boolean>(mapDefaults.showGrid);
  const [mapShowCoordinates, setMapShowCoordinates] = useState<boolean>(
    mapDefaults.showCoordinates
  );
  const [mapOrientation, setMapOrientation] = useState<PrintOrientationPreference>('auto');

  const handleSelectMap = (newSlug: string) => {
    setSelectedMapSlug(newSlug);
    const nextMap = index.maps.find((m) => m.slug === newSlug) ?? null;
    const defaults = getInitialMapDefaults(nextMap);
    setMapScaleMode(defaults.scaleMode);
    setMapPrintBw(defaults.printBw);
    setMapShowGrid(defaults.showGrid);
    setMapShowCoordinates(defaults.showCoordinates);
  };

  const toggleSlug = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const setCopies = (slug: string, count: number) => {
    setCopiesBySlug((prev) => ({
      ...prev,
      [slug]: Math.min(8, Math.max(1, count)),
    }));
  };

  const selectMissingMinis = () => {
    setSelectedSlugs(
      standeeCandidates.filter((d) => !d.frontmatter.has_3d_mini).map((d) => d.slug)
    );
  };

  const selectedCardDocs = printableEntities.filter((d) => selectedSlugs.includes(d.slug));
  const selectedStandeeDocs = standeeCandidates.filter((d) => selectedSlugs.includes(d.slug));

  const standeeInstances: StandeeInstance[] = useMemo(() => {
    const out: StandeeInstance[] = [];
    for (const doc of selectedStandeeDocs) {
      const count = copiesBySlug[doc.slug] ?? 1;
      for (let i = 1; i <= count; i++) {
        out.push({
          doc,
          copyNumber: count > 1 ? i : undefined,
          key: `${doc.category}-${doc.slug}-${i}`,
        });
      }
    }
    return out;
  }, [selectedStandeeDocs, copiesBySlug]);

  const activeSession =
    index.byCategory.sessions.find((s) => s.slug === selectedSessionSlug) ?? null;
  const activeMap = index.maps.find((m) => m.slug === selectedMapSlug) ?? null;
  const paperConfig = PAPER_CONFIGS[paper];

  const effectiveScaleMode: MapScaleMode =
    paper === '4x6' ? 'fit' : mapScaleMode;

  const tilePlan = useMemo(() => {
    if (!activeMap || paper === '4x6') return null;
    return computePrintTiles(activeMap.grid, paper, mapOrientation);
  }, [activeMap, paper, mapOrientation]);

  const isLandscapePrint = (() => {
    if (mode !== 'map') return false;
    if (paper === '4x6') return true;
    if (effectiveScaleMode === 'true-scale' && tilePlan) {
      return tilePlan.orientation === 'landscape';
    }
    if (mapOrientation === 'landscape') return true;
    if (mapOrientation === 'portrait') return false;
    if (activeMap && mapShowGrid) {
      return activeMap.grid.columns >= activeMap.grid.rows;
    }
    return true;
  })();

  const pageRule = getPrintPageRule(paper, isLandscapePrint);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-6 print-reset">
      <style>{`@media print { @page { size: ${pageRule.size}; margin: ${pageRule.margin}; } }`}</style>
      <div className="no-print print:hidden space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-emerald-brand">
              Schermvrije Tafelvoorbereiding · @media print
            </div>
            <h1 className="font-display text-3xl font-semibold text-ink">
              Printstudio
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-xl border border-sand bg-linen/70 p-0.5">
              {PAPER_ORDER.map((sz) => {
                const cfg = PAPER_CONFIGS[sz];
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setPaper(sz)}
                    title={`${cfg.label} (${cfg.sublabel})`}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      paper === sz ? 'bg-cream text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep shadow-xs"
            >
              <Printer className="w-4 h-4" /> Nu printen
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            {
              key: 'cards',
              label: paper === '4x6' ? 'Speelkaarten (1×4×6")' : '3×3 Speelkaarten',
              Icon: Grid3X3,
            },
            {
              key: 'session',
              label: paper === '4x6' ? 'Sessieblad (Index)' : '1-Pagina Sessieblad',
              Icon: FileText,
            },
            { key: 'standees', label: 'Opvouwbare Miniaturen', Icon: Scissors },
            {
              key: 'map',
              label: paper === '4x6' ? 'Plattegrond (6×4" Liggend)' : 'Plattegrond Printen',
              Icon: MapIcon,
            },
          ].map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key as PrintMode)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                mode === key
                  ? 'bg-cream border-amber-brand/50 text-amber-deep shadow-xs'
                  : 'bg-linen/60 border-sand text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {paper === '4x6' && (
          <div className="rounded-xl border border-amber-brand/30 bg-amber-brand/10 px-3.5 py-2 text-xs text-ink">
            <strong className="text-amber-deep">Canon SELPHY CP1500 tip:</strong> kies in het
            printvenster papierformaat <strong>Postcard / 4×6&quot; (100 × 148 mm)</strong>
            {mode === 'map'
              ? ' en oriëntatie Liggend (6×4"). Voor 1:1 tegelprinten van gevechtskaarten kies je A4 of Letter.'
              : ' en oriëntatie Staand (4×6").'}
          </div>
        )}

        {/* Mode-Specific Selectors */}
        <div className="rounded-2xl border border-sand bg-cream p-4 space-y-3">
          {(mode === 'cards' || mode === 'standees') && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-muted">
                  {mode === 'cards'
                    ? `${selectedCardDocs.length} kaart(en) geselecteerd — ${paperConfig.cardsPerPage} per ${paper === '4x6' ? 'foto' : 'pagina'}`
                    : `${standeeInstances.length} miniatuur/miniaturen totaal — ${paperConfig.standeesPerPage} per ${paper === '4x6' ? 'foto' : 'pagina'}`}
                </span>
                <div className="flex flex-wrap gap-2">
                  {mode === 'standees' && (
                    <button
                      type="button"
                      onClick={selectMissingMinis}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-soft text-emerald-brand border border-emerald-brand/25 px-2.5 py-1 text-[11px] font-semibold hover:bg-emerald-brand hover:text-white transition-colors"
                    >
                      <Box className="w-3 h-3" /> Alles zonder 3D-mini
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedSlugs(
                        (mode === 'cards' ? printableEntities : standeeCandidates).map((d) => d.slug)
                      )
                    }
                    className="rounded-lg border border-sand bg-parchment px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-linen"
                  >
                    Selecteer alles
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSlugs([])}
                    className="rounded-lg border border-sand bg-parchment px-2.5 py-1 text-[11px] font-semibold text-ink-muted hover:text-ink"
                  >
                    Wis
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(mode === 'cards' ? printableEntities : standeeCandidates).map((doc) => {
                  const active = selectedSlugs.includes(doc.slug);
                  const copies = copiesBySlug[doc.slug] ?? 1;
                  return (
                    <div
                      key={`${doc.category}-${doc.slug}`}
                      className={`inline-flex items-center rounded-full border transition-colors ${
                        active
                          ? 'bg-amber-brand border-amber-brand text-white'
                          : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSlug(doc.slug)}
                        className="px-3 py-1 text-xs font-semibold"
                      >
                        {doc.displayTitle}
                        {mode === 'standees' && !doc.frontmatter.has_3d_mini && (
                          <span className="ml-1 opacity-80 text-[10px]">★</span>
                        )}
                      </button>

                      {mode === 'standees' && active && (
                        <div className="flex items-center gap-0.5 pr-1.5 pl-1 border-l border-white/25">
                          <button
                            type="button"
                            onClick={() => setCopies(doc.slug, copies - 1)}
                            className="h-4 w-4 rounded-full bg-white/20 hover:bg-white/35 flex items-center justify-center"
                            aria-label={`Minder kopieën van ${doc.displayTitle}`}
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="text-[10px] font-mono font-bold px-1">{copies}×</span>
                          <button
                            type="button"
                            onClick={() => setCopies(doc.slug, copies + 1)}
                            className="h-4 w-4 rounded-full bg-white/20 hover:bg-white/35 flex items-center justify-center"
                            aria-label={`Meer kopieën van ${doc.displayTitle}`}
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {mode === 'standees' && (
                <p className="text-[11px] text-ink-soft">
                  Tip: kies 2×–8× bij goblins of ratten om automatisch genummerde voetjes (① ② ③...) te printen, net als in <em>Monster Cards I</em>.
                </p>
              )}
            </>
          )}

          {mode === 'session' && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Kies sessie:
              </label>
              <select
                value={selectedSessionSlug}
                onChange={(e) => setSelectedSessionSlug(e.target.value)}
                className="rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink min-w-[260px]"
              >
                {index.byCategory.sessions.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    #{String(s.frontmatter.session_number ?? '?')} — {s.displayTitle}
                  </option>
                ))}
              </select>
            </div>
          )}

          {mode === 'map' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Plattegrond:
                  </label>
                  <select
                    value={selectedMapSlug}
                    onChange={(e) => handleSelectMap(e.target.value)}
                    className="rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink"
                  >
                    {index.maps.map((m) => (
                      <option key={m.slug} value={m.slug}>
                        [{m.kind === 'battlemap' ? 'Gevechtskaart' : 'Overzicht'}] {m.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="inline-flex rounded-xl border border-sand bg-linen/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => setMapLayer('player')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      mapLayer === 'player' ? 'bg-cream text-ink shadow-xs' : 'text-ink-muted'
                    }`}
                  >
                    Spelerskaart (Schoon)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapLayer('dm')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      mapLayer === 'dm' ? 'bg-cream text-ink shadow-xs' : 'text-ink-muted'
                    }`}
                  >
                    Spelleider-sleutelkaart
                  </button>
                </div>
              </div>

              {activeMap && (
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-sand/60">
                  {/* Scale selector (A4 / Letter only) */}
                  {paper !== '4x6' && (
                    <div className="inline-flex rounded-xl border border-sand bg-linen/70 p-0.5">
                      <button
                        type="button"
                        onClick={() => setMapScaleMode('fit')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          effectiveScaleMode === 'fit'
                            ? 'bg-cream text-ink shadow-xs'
                            : 'text-ink-muted'
                        }`}
                      >
                        Passend op 1 pagina
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMapScaleMode('true-scale');
                          setMapShowGrid(true);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          effectiveScaleMode === 'true-scale'
                            ? 'bg-cream text-emerald-brand shadow-xs'
                            : 'text-ink-muted'
                        }`}
                      >
                        Ware grootte 1:1 ({activeMap.grid.cellSizeMm} mm)
                      </button>
                    </div>
                  )}

                  {/* Color / B&W Printer Mode */}
                  <div className="inline-flex rounded-xl border border-sand bg-linen/70 p-0.5">
                    <button
                      type="button"
                      onClick={() => setMapPrintBw(false)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        !mapPrintBw ? 'bg-cream text-ink shadow-xs' : 'text-ink-muted'
                      }`}
                    >
                      Kleur
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapPrintBw(true)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        mapPrintBw ? 'bg-ink text-white shadow-xs' : 'text-ink-muted'
                      }`}
                    >
                      Zwart-wit (printvriendelijk)
                    </button>
                  </div>

                  {/* Orientation */}
                  {paper !== '4x6' && (
                    <select
                      value={mapOrientation}
                      onChange={(e) =>
                        setMapOrientation(e.target.value as PrintOrientationPreference)
                      }
                      aria-label="Oriëntatie"
                      className="rounded-xl border border-sand bg-white px-2.5 py-1.5 text-xs font-semibold text-ink"
                    >
                      <option value="auto">Oriëntatie: Auto</option>
                      <option value="landscape">Liggend</option>
                      <option value="portrait">Staand</option>
                    </select>
                  )}

                  {/* Grid toggles */}
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mapShowGrid}
                      onChange={(e) => setMapShowGrid(e.target.checked)}
                      className="rounded border-sand accent-emerald-brand"
                    />
                    Raster op print
                  </label>
                  {mapShowGrid && (
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mapShowCoordinates}
                        onChange={(e) => setMapShowCoordinates(e.target.checked)}
                        className="rounded border-sand accent-emerald-brand"
                      />
                      Coördinaten
                    </label>
                  )}
                </div>
              )}

              {activeMap && effectiveScaleMode === 'true-scale' && tilePlan && (
                <div className="rounded-xl border border-emerald-brand/30 bg-emerald-soft/45 px-3.5 py-2 text-xs text-ink">
                  <strong className="text-emerald-brand">Ware grootte 1:1:</strong>{' '}
                  {activeMap.grid.columns}×{activeMap.grid.rows} vakken ×{' '}
                  {activeMap.grid.cellSizeMm} mm ={' '}
                  <strong>
                    {formatCm(tilePlan.totalWidthMm)} × {formatCm(tilePlan.totalHeightMm)} cm
                  </strong>{' '}
                  →{' '}
                  <strong>
                    {tilePlan.totalPages} {tilePlan.totalPages === 1 ? 'pagina' : "pagina's"}{' '}
                    {paperConfig.label} ({tilePlan.orientation === 'landscape' ? 'liggend' : 'staand'})
                  </strong>
                  {tilePlan.totalPages > 1 ? ' — plak de delen langs de vakranden aan elkaar.' : '.'}{' '}
                  Zet de printschaal in je browser op <strong>100% / Ware grootte</strong>.
                </div>
              )}

              {mapPrintBw && (
                <div className="rounded-xl border border-ink/25 bg-linen/70 px-3.5 py-2 text-xs text-ink">
                  <strong>Zwart-wit modus actief:</strong> verhoogd contrast, lichtere achtergrond
                  (bespaart toner) en haarscherpe zwarte rasterlijnen en pin-randen.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="print-reset">
        {mode === 'cards' && <PrintCardsSheet docs={selectedCardDocs} paper={paper} />}
        {mode === 'session' && (
          <PrintSessionSheet session={activeSession} index={index} paper={paper} />
        )}
        {mode === 'standees' && <PrintStandeesSheet items={standeeInstances} paper={paper} />}
        {mode === 'map' && (
          <PrintMapSheet
            map={activeMap}
            layer={mapLayer}
            docs={index.docs}
            paper={paper}
            scaleMode={effectiveScaleMode}
            printBw={mapPrintBw}
            showGrid={mapShowGrid}
            showCoordinates={mapShowCoordinates}
            orientation={mapOrientation}
          />
        )}
      </div>
    </div>
  );
}

export function PrintStudioClient() {
  const searchParams = useSearchParams();
  const { index, loading } = useCampaign();

  const rawMode = searchParams.get('mode') || 'cards';
  const initialMode: PrintMode = ['cards', 'session', 'standees', 'map'].includes(rawMode)
    ? (rawMode as PrintMode)
    : 'cards';
  const initialSlugsParam = searchParams.get('slugs');
  const initialSlug = searchParams.get('slug');
  const initialLayer = searchParams.get('layer') === 'player' ? 'player' : 'dm';

  if (loading || !index) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="h-64 rounded-2xl bg-linen animate-pulse" />
      </div>
    );
  }

  return (
    <PrintStudioInner
      key={`${index.worldId}|${initialMode}|${initialSlugsParam ?? ''}|${initialSlug ?? ''}|${initialLayer}`}
      index={index}
      initialMode={initialMode}
      initialSlugsParam={initialSlugsParam}
      initialSlug={initialSlug}
      initialLayer={initialLayer}
    />
  );
}

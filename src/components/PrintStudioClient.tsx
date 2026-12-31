'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  FileText,
  Grid3X3,
  Map as MapIcon,
  Printer,
  Scissors,
  Box,
} from 'lucide-react';
import type { CampaignIndex } from '@/lib/campaign/types';
import { useCampaign } from './CampaignProvider';
import { PrintCardsSheet } from './print/PrintCardsSheet';
import { PrintSessionSheet } from './print/PrintSessionSheet';
import { PrintStandeesSheet } from './print/PrintStandeesSheet';
import { PrintMapSheet } from './print/PrintMapSheet';

type PrintMode = 'cards' | 'session' | 'standees' | 'map';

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

  const [mode, setMode] = useState<PrintMode>(initialMode);
  const [paper, setPaper] = useState<'a4' | 'letter'>('a4');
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
  const [selectedSessionSlug, setSelectedSessionSlug] = useState<string>(() => {
    if (initialMode === 'session' && initialSlug) return initialSlug;
    return index.byCategory.sessions[0]?.slug ?? '';
  });
  const [selectedMapSlug, setSelectedMapSlug] = useState<string>(() => {
    if (initialMode === 'map' && initialSlug) return initialSlug;
    return index.maps[0]?.slug ?? '';
  });
  const [mapLayer, setMapLayer] = useState<'player' | 'dm'>(initialLayer);

  const toggleSlug = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const selectMissingMinis = () => {
    setSelectedSlugs(
      standeeCandidates.filter((d) => !d.frontmatter.has_3d_mini).map((d) => d.slug)
    );
  };

  const selectedCardDocs = printableEntities.filter((d) => selectedSlugs.includes(d.slug));
  const selectedStandeeDocs = standeeCandidates.filter((d) => selectedSlugs.includes(d.slug));
  const activeSession =
    index.byCategory.sessions.find((s) => s.slug === selectedSessionSlug) ?? null;
  const activeMap = index.maps.find((m) => m.slug === selectedMapSlug) ?? null;

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-6 print-reset">
      {/* Screen-Only Control Bar */}
      <div className="no-print print:hidden space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-emerald-brand">
              Screen-Free Tabletop Prep · @media print
            </div>
            <h1 className="font-display text-3xl font-semibold text-ink">
              Print-on-Command Studio
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-xl border border-sand bg-linen/70 p-0.5">
              {(['a4', 'letter'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPaper(sz)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase transition-colors ${
                    paper === sz ? 'bg-cream text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep shadow-xs"
            >
              <Printer className="w-4 h-4" /> Print Now
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'cards', label: '3×3 Cut-and-Play Cards', Icon: Grid3X3 },
            { key: 'session', label: 'One-Page Session Sheet', Icon: FileText },
            { key: 'standees', label: 'Foldable Paper Standees', Icon: Scissors },
            { key: 'map', label: 'Map Printout', Icon: MapIcon },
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

        {/* Mode-Specific Selectors */}
        <div className="rounded-2xl border border-sand bg-cream p-4 space-y-3">
          {(mode === 'cards' || mode === 'standees') && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-muted">
                  {mode === 'cards'
                    ? `Selected ${selectedCardDocs.length} card(s) — prints 9 per page`
                    : `Selected ${selectedStandeeDocs.length} standee(s) — prints 4 per page`}
                </span>
                <div className="flex flex-wrap gap-2">
                  {mode === 'standees' && (
                    <button
                      type="button"
                      onClick={selectMissingMinis}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-soft text-emerald-brand border border-emerald-brand/25 px-2.5 py-1 text-[11px] font-semibold hover:bg-emerald-brand hover:text-white transition-colors"
                    >
                      <Box className="w-3 h-3" /> Select All Without 3D Mini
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
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSlugs([])}
                    className="rounded-lg border border-sand bg-parchment px-2.5 py-1 text-[11px] font-semibold text-ink-muted hover:text-ink"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(mode === 'cards' ? printableEntities : standeeCandidates).map((doc) => {
                  const active = selectedSlugs.includes(doc.slug);
                  return (
                    <button
                      key={`${doc.category}-${doc.slug}`}
                      type="button"
                      onClick={() => toggleSlug(doc.slug)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-amber-brand border-amber-brand text-white'
                          : 'bg-parchment border-sand text-ink-muted hover:text-ink'
                      }`}
                    >
                      {doc.displayTitle}
                      {mode === 'standees' && !doc.frontmatter.has_3d_mini && (
                        <span className="ml-1 opacity-80 text-[10px]">★</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {mode === 'session' && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Choose Session:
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
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Map:
                </label>
                <select
                  value={selectedMapSlug}
                  onChange={(e) => setSelectedMapSlug(e.target.value)}
                  className="rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink"
                >
                  {index.maps.map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.title}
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
                  Player Map (Clean)
                </button>
                <button
                  type="button"
                  onClick={() => setMapLayer('dm')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mapLayer === 'dm' ? 'bg-cream text-ink shadow-xs' : 'text-ink-muted'
                  }`}
                >
                  DM Key (Pins + Legend)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Printable Output Area */}
      <div className="print-reset">
        {mode === 'cards' && <PrintCardsSheet docs={selectedCardDocs} paper={paper} />}
        {mode === 'session' && (
          <PrintSessionSheet session={activeSession} index={index} paper={paper} />
        )}
        {mode === 'standees' && <PrintStandeesSheet docs={selectedStandeeDocs} paper={paper} />}
        {mode === 'map' && (
          <PrintMapSheet
            map={activeMap}
            layer={mapLayer}
            docs={index.docs}
            paper={paper}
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
      key={`${initialMode}|${initialSlugsParam ?? ''}|${initialSlug ?? ''}|${initialLayer}`}
      index={index}
      initialMode={initialMode}
      initialSlugsParam={initialSlugsParam}
      initialSlug={initialSlug}
      initialLayer={initialLayer}
    />
  );
}

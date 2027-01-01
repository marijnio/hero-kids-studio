'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronsUpDown,
  FlaskConical,
  Globe,
  GraduationCap,
  Plus,
  Sparkles,
} from 'lucide-react';
import type { WorldAccent, WorldKind, WorldSummary } from '@/lib/campaign/types';
import { useCampaign } from './CampaignProvider';

export const WORLD_KIND_META: Record<
  WorldKind,
  {
    label: string;
    shortLabel: string;
    badgeCls: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  campaign: {
    label: 'Campagne',
    shortLabel: 'Campagne',
    badgeCls: 'bg-amber-soft text-amber-deep border-amber-brand/30',
    Icon: Sparkles,
  },
  tutorial: {
    label: 'Tutorial',
    shortLabel: 'Tutorial',
    badgeCls: 'bg-emerald-soft text-emerald-brand border-emerald-brand/30',
    Icon: GraduationCap,
  },
  sandbox: {
    label: 'Zandbak',
    shortLabel: 'Zandbak',
    badgeCls: 'bg-indigo-soft text-indigo-brand border-indigo-brand/30',
    Icon: FlaskConical,
  },
};

export const WORLD_ACCENT_DOT: Record<WorldAccent, string> = {
  amber: 'bg-amber-brand',
  emerald: 'bg-emerald-brand',
  indigo: 'bg-indigo-brand',
  crimson: 'bg-crimson-brand',
  slate: 'bg-ink-muted',
};

export function WorldSwitcher({
  collapsed = false,
  compact = false,
  onNavigate,
}: {
  collapsed?: boolean;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const {
    worlds,
    activeWorldId,
    index,
    switchWorld,
    openCreateWorldModal,
  } = useCampaign();
  const [open, setOpen] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const activeWorld: WorldSummary | null =
    worlds.find((w) => w.id === activeWorldId) ??
    (index
      ? {
          id: index.worldId,
          title: index.config.campaign_title,
          description: index.config.description,
          kind: index.config.kind,
          accent: index.config.accent,
          seedTemplate: index.config.seed_template,
          isDefault: true,
          counts: {
            heroes: index.byCategory.heroes.length,
            npcs: index.byCategory.npcs.length,
            creatures: index.byCategory.creatures.length,
            items: index.byCategory.items.length,
            sessions: index.byCategory.sessions.length,
            maps: index.maps.length,
            rules: index.byCategory.rules.length,
          },
          updatedAt: '',
        }
      : null);

  const kindMeta = activeWorld ? WORLD_KIND_META[activeWorld.kind] : WORLD_KIND_META.campaign;
  const KindIcon = kindMeta.Icon;

  const handleSelect = async (worldId: string) => {
    if (worldId === activeWorldId) {
      setOpen(false);
      return;
    }
    setSwitchingId(worldId);
    try {
      await switchWorld(worldId);
      setOpen(false);
      onNavigate?.();
    } finally {
      setSwitchingId(null);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={activeWorld ? `Actieve wereld: ${activeWorld.title}` : 'Kies een wereld'}
        className={`flex items-center gap-2 rounded-xl border border-sand bg-cream/90 hover:border-sand-strong hover:bg-cream transition-colors text-left ${
          collapsed
            ? 'h-9 w-9 justify-center p-0'
            : compact
              ? 'px-2.5 py-1.5 text-xs max-w-[180px]'
              : 'w-full px-2.5 py-2'
        }`}
      >
        <span
          className={`h-2.5 w-2.5 rounded-full shrink-0 ${
            activeWorld ? WORLD_ACCENT_DOT[activeWorld.accent] : 'bg-amber-brand'
          }`}
        />
        {!collapsed && (
          <>
            <div className="flex-1 min-w-0 leading-tight">
              <div className={`font-semibold text-ink truncate ${compact ? 'text-[11px]' : 'text-xs'}`}>
                {activeWorld?.title || 'Wereld laden...'}
              </div>
              {!compact && (
                <div className="flex items-center gap-1 mt-0.5">
                  <KindIcon className="w-2.5 h-2.5 text-ink-soft shrink-0" />
                  <span className="text-[10px] font-medium text-ink-muted truncate">
                    {kindMeta.label}
                  </span>
                </div>
              )}
            </div>
            <ChevronsUpDown className="w-3.5 h-3.5 text-ink-soft shrink-0" />
          </>
        )}
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Wissel van wereld"
          className={`z-[60] rounded-2xl border border-sand bg-cream shadow-2xl overflow-hidden ${
            collapsed
              ? 'absolute left-12 top-0 w-72'
              : compact
                ? 'fixed left-3 right-3 top-14 sm:left-auto sm:right-3 sm:w-72'
                : 'absolute left-0 right-0 mt-1.5 min-w-[232px]'
          }`}
        >
          <div className="px-3 py-2 border-b border-sand/70 bg-linen/60 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
              Werelden ({worlds.length})
            </span>
            <span className="text-[10px] text-ink-soft">Tab-geïsoleerd</span>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
            {worlds.map((world) => {
              const isCurrent = world.id === activeWorldId;
              const meta = WORLD_KIND_META[world.kind];
              const totalEntities =
                world.counts.heroes +
                world.counts.npcs +
                world.counts.creatures +
                world.counts.items;
              return (
                <button
                  key={world.id}
                  type="button"
                  role="option"
                  aria-selected={isCurrent}
                  disabled={switchingId === world.id}
                  onClick={() => handleSelect(world.id)}
                  className={`w-full flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    isCurrent
                      ? 'bg-linen border border-sand'
                      : 'border border-transparent hover:bg-parchment'
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 rounded-full shrink-0 ${WORLD_ACCENT_DOT[world.accent]}`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-ink truncate">
                        {world.title}
                      </span>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-emerald-brand shrink-0" />}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <span
                        className={`rounded-full border px-1.5 py-px text-[9.5px] font-bold ${meta.badgeCls}`}
                      >
                        {meta.shortLabel}
                      </span>
                      <span className="text-[10px] text-ink-soft">
                        {totalEntities} kaarten · {world.counts.maps} pl.
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-1.5 border-t border-sand/70 bg-linen/40 space-y-0.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
                openCreateWorldModal();
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-amber-deep hover:bg-amber-soft/70 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Nieuwe wereld aanmaken
            </button>
            <Link
              href="/worlds"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:bg-parchment hover:text-ink transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              Alle werelden beheren
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

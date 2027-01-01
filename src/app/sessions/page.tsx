'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BookOpen, Calendar, Plus, Printer, ScrollText, ArrowRight } from 'lucide-react';
import { useCampaign } from '@/components/CampaignProvider';
import { TemplateLibraryModal } from '@/components/TemplateLibraryModal';

export default function SessionsPage() {
  const { index, activeWorldId, loading, openCreateModal } = useCampaign();
  const [filter, setFilter] = useState<'all' | 'planned' | 'played'>('all');
  const [libraryOpen, setLibraryOpen] = useState(false);

  const sessions = (index?.byCategory.sessions ?? []).filter((s) =>
    filter === 'all' ? true : s.frontmatter.status === filter
  );

  return (
    <div className="max-w-5xl mx-auto px-5 md:px-8 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-amber-brand">
            Avonturenlogboek · ./campaign/{activeWorldId ? `worlds/${activeWorldId}/` : ''}sessions/
          </div>
          <h1 className="font-display text-3xl font-semibold text-ink">Sessies</h1>
          <p className="text-sm text-ink-muted mt-1">
            Plan ontmoetingen, verwerk sessieverslagen en print 1-pagina spelleider-bladen.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-brand/35 bg-emerald-soft/70 px-3.5 py-2 text-xs font-semibold text-emerald-brand hover:bg-emerald-soft"
          >
            <BookOpen className="w-4 h-4" /> Kelder Vol Ratten
          </button>
          <Link
            href="/recap"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:bg-linen"
          >
            <ScrollText className="w-4 h-4 text-amber-brand" /> Verslag-parser
          </Link>
          <button
            type="button"
            onClick={() => openCreateModal('sessions')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep"
          >
            <Plus className="w-4 h-4" /> Nieuwe Sessie
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {[
          { key: 'all', label: 'Alle sessies' },
          { key: 'planned', label: 'Gepland' },
          { key: 'played', label: 'Gespeeld' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key as 'all' | 'planned' | 'played')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
              filter === tab.key
                ? 'bg-cream border-amber-brand/40 text-amber-deep shadow-xs'
                : 'bg-linen/60 border-sand text-ink-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && !index ? (
        <div className="h-32 rounded-2xl bg-linen animate-pulse" />
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => {
            const isPlayed = session.frontmatter.status === 'played';
            const featured = Array.isArray(session.frontmatter.featured_entities)
              ? session.frontmatter.featured_entities
              : [];
            return (
              <div
                key={session.slug}
                className="rounded-2xl border border-sand bg-cream p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-sand-strong transition-colors"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-linen border border-sand px-2 text-xs font-bold font-mono text-ink">
                      #{String(session.frontmatter.session_number ?? '?').padStart(2, '0')}
                    </span>
                    <Link
                      href={`/editor/sessions/${session.slug}`}
                      className="font-display text-xl font-semibold text-ink hover:text-amber-deep"
                    >
                      {session.displayTitle}
                    </Link>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        isPlayed
                          ? 'bg-emerald-soft text-emerald-brand'
                          : 'bg-amber-soft text-amber-deep'
                      }`}
                    >
                      {isPlayed ? 'Gespeeld' : 'Gepland'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-ink-muted">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{String(session.frontmatter.date || 'Geen datum')}</span>
                    {featured.length > 0 && (
                      <span>· Gekoppeld: {featured.slice(0, 5).map(String).join(', ')}{featured.length > 5 ? ` +${featured.length - 5}` : ''}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/print?mode=session&slug=${session.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-parchment px-3 py-2 text-xs font-semibold text-ink hover:bg-linen"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print Sessieblad
                  </Link>
                  <Link
                    href={`/editor/sessions/${session.slug}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink/85"
                  >
                    Bewerken <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TemplateLibraryModal
        open={libraryOpen}
        mode="sessions"
        onClose={() => setLibraryOpen(false)}
      />
    </div>
  );
}

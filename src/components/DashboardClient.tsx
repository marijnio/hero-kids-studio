'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Map as MapIcon,
  Plus,
  Printer,
  ScrollText,
  Shield,
  Skull,
  Sparkles,
  UserRound,
  ZoomIn,
} from 'lucide-react';
import { useCampaign } from './CampaignProvider';
import { DicePoolStrip } from './DicePoolStrip';
import { ImageLightbox } from './ImageLightbox';

export function DashboardClient() {
  const { index, loading, error, openCreateModal, aiStatus } = useCampaign();
  const [lightboxHero, setLightboxHero] = useState<{
    src: string;
    alt: string;
    title: string;
    editHref: string;
  } | null>(null);

  if (loading && !index) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="animate-pulse space-y-6">
          <div className="h-32 rounded-2xl bg-linen border border-sand" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-linen border border-sand" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !index) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16">
        <div className="rounded-2xl border border-crimson-brand/30 bg-crimson-soft/50 p-6 text-crimson-brand">
          <h1 className="font-display text-xl font-semibold mb-1">Campagne kon niet worden geladen</h1>
          <p className="text-sm">{error || 'Onbekende fout.'}</p>
        </div>
      </div>
    );
  }

  const activeHeroes = index.byCategory.heroes.filter((h) =>
    index.config.active_heroes.includes(h.slug)
  );
  const heroRow = activeHeroes.length > 0 ? activeHeroes : index.byCategory.heroes;
  const recentSessions = index.byCategory.sessions.slice(0, 4);

  const standeeNeededCount = [
    ...index.byCategory.creatures,
    ...index.byCategory.npcs,
    ...index.byCategory.heroes,
  ].filter((d) => !d.frontmatter.has_3d_mini).length;

  const stats = [
    { label: 'Helden', count: index.byCategory.heroes.length, href: '/vault/heroes', Icon: Shield, tone: 'text-indigo-brand bg-indigo-soft' },
    { label: 'Personages', count: index.byCategory.npcs.length, href: '/vault/npcs', Icon: UserRound, tone: 'text-emerald-brand bg-emerald-soft' },
    { label: 'Monsters', count: index.byCategory.creatures.length, href: '/vault/creatures', Icon: Skull, tone: 'text-crimson-brand bg-crimson-soft' },
    { label: 'Uitrusting', count: index.byCategory.items.length, href: '/vault/items', Icon: Sparkles, tone: 'text-amber-deep bg-amber-soft' },
    { label: 'Sessies', count: index.byCategory.sessions.length, href: '/sessions', Icon: Calendar, tone: 'text-[#463a2a] bg-[#ece6dc]' },
    { label: 'Plattegronden', count: index.maps.length, href: '/maps', Icon: MapIcon, tone: 'text-[#25526b] bg-[#e3edf2]' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-7 space-y-7">
      {/* Campaign Banner */}
      <section className="rounded-3xl border border-sand bg-cream shadow-xs overflow-hidden">
        <div className="p-6 md:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-widest text-amber-brand">
              Lokale Spelleider-studio · ./campaign/
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-ink">
              {index.config.campaign_title}
            </h1>
            <p className="text-sm text-ink-muted line-clamp-2">
              <span className="font-semibold text-ink">Vaste tekenstijl:</span>{' '}
              {index.config.art_style_prompt}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openCreateModal('sessions')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-3.5 py-2 text-sm font-semibold text-white hover:bg-amber-deep transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" /> Nieuwe Sessie
            </button>
            <button
              type="button"
              onClick={() => openCreateModal('creatures')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-parchment px-3.5 py-2 text-sm font-semibold text-ink hover:bg-linen transition-colors"
            >
              <Plus className="w-4 h-4" /> Nieuw Monster
            </button>
            <button
              type="button"
              onClick={() => openCreateModal('items')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-parchment px-3.5 py-2 text-sm font-semibold text-ink hover:bg-linen transition-colors"
            >
              <Plus className="w-4 h-4" /> Nieuw Voorwerp
            </button>
            <button
              type="button"
              onClick={() => openCreateModal('npcs')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-parchment px-3.5 py-2 text-sm font-semibold text-ink hover:bg-linen transition-colors"
            >
              <Plus className="w-4 h-4" /> Nieuw Personage
            </button>
          </div>
        </div>

        {/* Active Party Strip */}
        {heroRow.length > 0 && (
          <div className="border-t border-sand/80 bg-linen/45 px-6 py-4 flex flex-wrap items-center gap-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
              Actieve Helden
            </span>
            <div className="flex flex-wrap gap-3">
              {heroRow.map((hero) => {
                const heroImg = typeof hero.frontmatter.image === 'string' ? hero.frontmatter.image : '';
                return (
                  <div
                    key={hero.slug}
                    className="flex items-center gap-3 rounded-2xl border border-sand bg-cream pr-3.5 pl-1.5 py-1.5 hover:border-amber-brand/45 hover:shadow-xs transition-all"
                  >
                    {heroImg ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxHero({
                            src: heroImg,
                            alt: hero.displayTitle,
                            title: hero.displayTitle,
                            editHref: `/editor/heroes/${hero.slug}`,
                          })
                        }
                        aria-label={`Bekijk afbeelding van ${hero.displayTitle} groter`}
                        className="group relative h-11 w-11 rounded-xl bg-white border border-sand/70 overflow-hidden shrink-0 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-brand/50"
                      >
                        <img
                          src={heroImg}
                          alt={hero.displayTitle}
                          className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-150"
                        />
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/40 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                          <ZoomIn className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    ) : (
                      <Link
                        href={`/editor/heroes/${hero.slug}`}
                        className="h-11 w-11 rounded-xl bg-white border border-sand/70 overflow-hidden shrink-0 flex items-center justify-center text-ink-soft"
                      >
                        <Shield className="w-5 h-5" />
                      </Link>
                    )}
                    <Link href={`/editor/heroes/${hero.slug}`} className="space-y-1">
                      <div className="text-sm font-semibold text-ink leading-none hover:text-amber-deep transition-colors">
                        {hero.displayTitle}
                      </div>
                      <DicePoolStrip
                        compact
                        melee={Number(hero.frontmatter.melee)}
                        ranged={Number(hero.frontmatter.ranged)}
                        magic={Number(hero.frontmatter.magic)}
                        armor={Number(hero.frontmatter.armor)}
                        health={Number(hero.frontmatter.health)}
                      />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Counts Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map(({ label, count, href, Icon, tone }) => (
          <Link
            key={label}
            href={href}
            className="rounded-2xl border border-sand bg-cream p-4 hover:border-sand-strong hover:-translate-y-0.5 hover:shadow-sm transition-all flex flex-col gap-3"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${tone}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display text-2xl font-semibold text-ink leading-none">
                {count}
              </div>
              <div className="text-xs font-medium text-ink-muted mt-1">{label}</div>
            </div>
          </Link>
        ))}
      </section>

      {/* Main Split: Recent Sessions + Action Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-ink">Recente Sessies</h2>
            <Link
              href="/sessions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-deep hover:underline"
            >
              Alles bekijken <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentSessions.map((session) => {
              const isPlayed = session.frontmatter.status === 'played';
              const featured = Array.isArray(session.frontmatter.featured_entities)
                ? session.frontmatter.featured_entities
                : [];
              return (
                <div
                  key={session.slug}
                  className="rounded-2xl border border-sand bg-cream p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-sand-strong transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold font-mono text-ink-soft">
                        #{String(session.frontmatter.session_number ?? '?').padStart(2, '0')}
                      </span>
                      <Link
                        href={`/editor/sessions/${session.slug}`}
                        className="font-display text-lg font-semibold text-ink hover:text-amber-deep truncate"
                      >
                        {session.displayTitle}
                      </Link>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          isPlayed
                            ? 'bg-emerald-soft text-emerald-brand'
                            : 'bg-amber-soft text-amber-deep'
                        }`}
                      >
                        {isPlayed ? 'Gespeeld' : 'Gepland'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap text-xs text-ink-muted">
                      {Boolean(session.frontmatter.date) && (
                        <span>{String(session.frontmatter.date)}</span>
                      )}
                      {featured.length > 0 && (
                        <span>· {featured.length} gekoppelde onderdelen</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/print?mode=session&slug=${session.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-parchment px-3 py-1.5 text-xs font-semibold text-ink hover:bg-linen"
                    >
                      <Printer className="w-3.5 h-3.5" /> Sessieblad
                    </Link>
                    <Link
                      href={`/editor/sessions/${session.slug}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink/85"
                    >
                      Openen
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick-Access Studio Tools */}
        <div className="space-y-4">
          <Link
            href="/recap"
            className="block rounded-2xl border border-sand bg-cream p-5 hover:border-amber-brand/50 hover:shadow-sm transition-all space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-amber-soft text-amber-deep flex items-center justify-center">
                <ScrollText className="w-5 h-5" />
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  aiStatus?.textConfigured
                    ? 'bg-emerald-soft text-emerald-brand'
                    : 'bg-linen text-ink-muted'
                }`}
              >
                {aiStatus?.textConfigured ? 'AI actief' : 'API-sleutel nodig'}
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold text-ink">
              AI Verslag-parser
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              Plak rommelige aantekeningen na een speelsessie en keur voorgestelde nieuwe
              personages, buit, aanvullingen en samenvattingen rustig goed.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-deep pt-1">
              Open Verslag-parser <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            href="/print?mode=standees"
            className="block rounded-2xl border border-sand bg-cream p-5 hover:border-emerald-brand/50 hover:shadow-sm transition-all space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-emerald-soft text-emerald-brand flex items-center justify-center">
                <Printer className="w-5 h-5" />
              </div>
              <span className="rounded-full bg-crimson-soft text-crimson-brand px-2 py-0.5 text-[10px] font-bold">
                {standeeNeededCount} {standeeNeededCount === 1 ? 'miniatuur' : 'miniaturen'} nodig
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold text-ink">
              Printstudio
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              Print 3×3 speelkaarten, 1-pagina spelleider-sessiebladen, genummerde opvouwbare
              papieren miniaturen en schone spelerskaarten.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-brand pt-1">
              Open Printstudio <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            href="/rules"
            className="flex items-center justify-between rounded-2xl border border-sand bg-linen/60 px-4 py-3.5 hover:bg-linen transition-colors"
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-4 h-4 text-emerald-brand" />
              <div className="text-xs">
                <div className="font-semibold text-ink">Spelregels, Calculator &amp; Woordenlijst</div>
                <div className="text-ink-muted">Officiële Hero Kids NL + {index.byCategory.rules.length} eigen regelbestanden</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-ink-muted" />
          </Link>
        </div>
      </section>

      {lightboxHero && (
        <ImageLightbox
          src={lightboxHero.src}
          alt={lightboxHero.alt}
          title={lightboxHero.title}
          subtitle="Held"
          editHref={lightboxHero.editHref}
          onClose={() => setLightboxHero(null)}
        />
      )}
    </div>
  );
}

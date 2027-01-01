'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Box,
  Check,
  Copy,
  Plus,
  Printer,
  Search,
  Shield,
  Skull,
  Sparkles,
  UserRound,
  ZoomIn,
} from 'lucide-react';
import { CATEGORY_LABELS, CATEGORY_SINGULAR, type EntityCategory } from '@/lib/campaign/paths';
import { useCampaign } from './CampaignProvider';
import { CopyToWorldModal } from './CopyToWorldModal';
import { DicePoolStrip } from './DicePoolStrip';
import { ImageLightbox } from './ImageLightbox';
import { TemplateLibraryModal } from './TemplateLibraryModal';

const CATEGORY_DESCRIPTIONS: Record<EntityCategory, string> = {
  heroes: 'Jullie jonge helden, dobbelsteenpoelen, speciale acties, bonusvermogens en 3D-miniaturen.',
  npcs: 'Vriendelijke dorpelingen, eigenwijze kooplieden en wijzen door de hele vallei.',
  creatures: 'Monsters, wachters en bazen — klaar om te printen als kaart of genummerde miniatuur.',
  items: 'Uitrusting, eenmalige voorwerpen en speciale voordelen volgens de officiële regels.',
};

const CATEGORY_ICON: Record<EntityCategory, React.ComponentType<{ className?: string }>> = {
  heroes: Shield,
  npcs: UserRound,
  creatures: Skull,
  items: Sparkles,
};

const ITEM_KIND_LABEL: Record<string, string> = {
  uitrusting: 'Uitrusting',
  voorwerp: 'Voorwerp',
  voordeel: 'Voordeel',
};

export function VaultClient({ category }: { category: EntityCategory }) {
  const { index, activeWorldId, loading, openCreateModal } = useCampaign();
  const scopeKey = `${activeWorldId ?? ''}|${category}`;
  const [search, setSearch] = useState('');
  const [tagState, setTagState] = useState<{ scope: string; tag: string | null }>({
    scope: scopeKey,
    tag: null,
  });
  const [miniFilter, setMiniFilter] = useState<'all' | 'has' | 'missing'>('all');
  const [selectedState, setSelectedState] = useState<{ scope: string; slugs: string[] }>({
    scope: scopeKey,
    slugs: [],
  });
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [copyModalOpen, setCopyModalOpen] = useState(false);

  const activeTag = tagState.scope === scopeKey ? tagState.tag : null;
  const setActiveTag = (
    next: string | null | ((prev: string | null) => string | null)
  ) => {
    setTagState((prev) => {
      const current = prev.scope === scopeKey ? prev.tag : null;
      return {
        scope: scopeKey,
        tag: typeof next === 'function' ? next(current) : next,
      };
    });
  };
  const selected = selectedState.scope === scopeKey ? selectedState.slugs : [];
  const setSelected = (next: string[] | ((prev: string[]) => string[])) => {
    setSelectedState((prev) => {
      const current = prev.scope === scopeKey ? prev.slugs : [];
      return {
        scope: scopeKey,
        slugs: typeof next === 'function' ? next(current) : next,
      };
    });
  };
  const [lightboxDoc, setLightboxDoc] = useState<{
    src: string;
    alt: string;
    title: string;
    subtitle: string;
    editHref: string;
  } | null>(null);

  const docs = useMemo(() => index?.byCategory[category] ?? [], [index, category]);
  const supportsMinis = category !== 'items';
  const supportsStats = category === 'heroes' || category === 'creatures';
  const supportsLibrary = category === 'heroes' || category === 'creatures';
  const HeaderIcon = CATEGORY_ICON[category];

  const categoryTags = useMemo(() => {
    const set = new Set<string>();
    for (const d of docs) {
      const tags = d.frontmatter.tags;
      if (Array.isArray(tags)) {
        tags.forEach((t) => typeof t === 'string' && t && set.add(t));
      }
    }
    return Array.from(set).sort();
  }, [docs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs.filter((d) => {
      if (activeTag) {
        const tags = Array.isArray(d.frontmatter.tags) ? d.frontmatter.tags : [];
        if (!tags.includes(activeTag)) return false;
      }
      if (supportsMinis && miniFilter === 'has' && !d.frontmatter.has_3d_mini) return false;
      if (supportsMinis && miniFilter === 'missing' && Boolean(d.frontmatter.has_3d_mini)) return false;
      if (q) {
        const hay = `${d.displayTitle} ${d.slug} ${d.frontmatter.normal_attack ?? ''} ${d.frontmatter.special_move ?? ''} ${d.frontmatter.bonus_ability ?? ''} ${d.frontmatter.effect ?? ''} ${d.frontmatter.role ?? ''} ${(Array.isArray(d.frontmatter.tags) ? d.frontmatter.tags.join(' ') : '')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [docs, activeTag, miniFilter, search, supportsMinis]);

  const toggleSelect = (slug: string) => {
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const selectAllVisible = () => {
    const slugs = filtered.map((d) => d.slug);
    const allSelected = slugs.every((s) => selected.includes(s));
    setSelected(
      allSelected
        ? selected.filter((s) => !slugs.includes(s))
        : Array.from(new Set([...selected, ...slugs]))
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-7 space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-amber-brand">
            Visuele Kluis · ./campaign/{activeWorldId ? `worlds/${activeWorldId}/` : ''}entities/{category}/
          </div>
          <h1 className="font-display text-3xl font-semibold text-ink flex items-center gap-2.5 mt-0.5">
            <HeaderIcon className="w-7 h-7 text-amber-brand" />
            {CATEGORY_LABELS[category]}
          </h1>
          <p className="text-sm text-ink-muted mt-1">{CATEGORY_DESCRIPTIONS[category]}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {supportsLibrary && (
            <button
              type="button"
              onClick={() => setLibraryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-brand/35 bg-emerald-soft/75 px-3 py-2 text-xs font-semibold text-emerald-brand hover:bg-emerald-soft"
            >
              <BookOpen className="w-4 h-4" /> Bibliotheek ({category === 'heroes' ? '10' : '18'})
            </button>
          )}
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={selectAllVisible}
              className="rounded-xl border border-sand bg-cream px-3 py-2 text-xs font-semibold text-ink hover:bg-linen"
            >
              {filtered.every((d) => selected.includes(d.slug)) ? 'Deselecteer alles' : 'Selecteer alles'}
            </button>
          )}
          <button
            type="button"
            onClick={() => openCreateModal(category)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep shadow-xs"
          >
            <Plus className="w-4 h-4" /> Nieuw {CATEGORY_SINGULAR[category].toLowerCase()}
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-sand bg-cream p-3.5 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-soft absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Zoek in ${CATEGORY_LABELS[category].toLowerCase()}, aanvallen of tags...`}
              className="w-full rounded-xl border border-sand bg-parchment/60 pl-9 pr-3 py-2 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
            />
          </div>

          {supportsMinis && (
            <div className="inline-flex rounded-xl border border-sand bg-linen/70 p-0.5 self-start">
              {[
                { key: 'all', label: 'Alle' },
                { key: 'has', label: '3D-miniatuur' },
                { key: 'missing', label: 'Papieren miniatuur' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setMiniFilter(opt.key as 'all' | 'has' | 'missing')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    miniFilter === opt.key
                      ? 'bg-cream text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {categoryTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTag(null)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition-colors ${
                activeTag === null
                  ? 'bg-ink text-white border-ink'
                  : 'bg-parchment text-ink-muted border-sand hover:text-ink'
              }`}
            >
              Alle tags
            </button>
            {categoryTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag((cur) => (cur === tag ? null : tag))}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition-colors ${
                  activeTag === tag
                    ? 'bg-amber-brand text-white border-amber-brand'
                    : 'bg-parchment text-ink-muted border-sand hover:border-amber-brand/40'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Card Grid */}
      {loading && !index ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-linen animate-pulse border border-sand" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sand-strong bg-cream/60 p-12 text-center space-y-2">
          <p className="font-display text-lg text-ink">Geen {CATEGORY_LABELS[category].toLowerCase()} gevonden met deze filters.</p>
          <p className="text-xs text-ink-muted">Wis je zoekopdracht, maak een nieuw bestand aan of importeer uit de Hero Kids Bibliotheek.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((doc) => {
            const isSelected = selected.includes(doc.slug);
            const img = typeof doc.frontmatter.image === 'string' ? doc.frontmatter.image : '';
            const tags = Array.isArray(doc.frontmatter.tags) ? doc.frontmatter.tags : [];
            const hasMini = Boolean(doc.frontmatter.has_3d_mini);

            return (
              <article
                key={doc.slug}
                className={`group rounded-2xl border bg-cream overflow-hidden flex flex-col transition-all hover:shadow-md ${
                  isSelected
                    ? 'border-amber-brand ring-2 ring-amber-brand/25'
                    : 'border-sand hover:border-sand-strong'
                }`}
              >
                {/* Artwork Header */}
                <div className="relative aspect-[4/3] bg-white border-b border-sand/70 p-3 flex items-center justify-center overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleSelect(doc.slug)}
                    aria-label={`Selecteer ${doc.displayTitle} om te printen`}
                    className={`absolute top-2.5 left-2.5 z-10 h-6 w-6 rounded-lg border flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-amber-brand border-amber-brand text-white shadow-xs'
                        : 'bg-cream/90 border-sand-strong text-transparent hover:border-amber-brand'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>

                  {supportsMinis && (
                    <span
                      className={`absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                        hasMini
                          ? 'bg-emerald-soft/95 text-emerald-brand border-emerald-brand/25'
                          : 'bg-cream/95 text-ink-muted border-sand'
                      }`}
                    >
                      <Box className="w-2.5 h-2.5" />
                      {hasMini ? '3D-mini' : 'Papieren mini'}
                    </span>
                  )}

                  {img ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxDoc({
                          src: img,
                          alt: doc.displayTitle,
                          title: doc.displayTitle,
                          subtitle: CATEGORY_SINGULAR[category],
                          editHref: `/editor/${category}/${doc.slug}`,
                        })
                      }
                      aria-label={`Bekijk afbeelding van ${doc.displayTitle} groter`}
                      className="relative h-full w-full flex items-center justify-center cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-brand/50 rounded-lg"
                    >
                      <img
                        src={img}
                        alt={doc.displayTitle}
                        className="max-h-full max-w-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                      />
                      <span className="pointer-events-none absolute bottom-1 right-1 inline-flex items-center gap-1 rounded-full bg-ink/75 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-xs">
                        <ZoomIn className="w-3 h-3" />
                        Vergroot
                      </span>
                    </button>
                  ) : (
                    <Link
                      href={`/editor/${category}/${doc.slug}`}
                      className="h-full w-full flex items-center justify-center"
                    >
                      <div className="flex flex-col items-center gap-1.5 text-ink-soft">
                        <HeaderIcon className="w-10 h-10 opacity-35" />
                        <span className="text-[11px]">Nog geen illustratie</span>
                      </div>
                    </Link>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <Link
                      href={`/editor/${category}/${doc.slug}`}
                      className="block font-display text-xl font-semibold text-ink group-hover:text-amber-deep leading-snug"
                    >
                      {doc.displayTitle}
                    </Link>

                    {supportsStats && (
                      <DicePoolStrip
                        melee={Number(doc.frontmatter.melee)}
                        ranged={Number(doc.frontmatter.ranged)}
                        magic={Number(doc.frontmatter.magic)}
                        armor={Number(doc.frontmatter.armor)}
                        health={Number(doc.frontmatter.health)}
                      />
                    )}

                    {supportsStats && (
                      <div className="text-[11px] text-ink-muted bg-parchment/80 rounded-lg p-2.5 border border-sand/60 space-y-1">
                        {Boolean(doc.frontmatter.normal_attack) && (
                          <p className="line-clamp-2">
                            <span className="font-semibold text-ink">Normale Aanval: </span>
                            {String(doc.frontmatter.normal_attack)}
                          </p>
                        )}
                        {Boolean(doc.frontmatter.special_move) && (
                          <p className="line-clamp-2">
                            <span className="font-semibold text-ink">Speciale Actie: </span>
                            {String(doc.frontmatter.special_move)}
                          </p>
                        )}
                        {Boolean(doc.frontmatter.bonus_ability) && (
                          <p className="line-clamp-2">
                            <span className="font-semibold text-ink">Bonus Vermogen: </span>
                            {String(doc.frontmatter.bonus_ability)}
                          </p>
                        )}
                      </div>
                    )}

                    {category === 'items' && (
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="inline-block rounded-full bg-indigo-soft text-indigo-brand px-2 py-0.5 text-[10px] font-bold">
                            {ITEM_KIND_LABEL[String(doc.frontmatter.item_kind)] || 'Voorwerp'}
                          </span>
                          <span className="inline-block rounded-full bg-amber-soft text-amber-deep px-2 py-0.5 text-[10px] font-bold">
                            {String(doc.frontmatter.uses || '1 gebruik')}
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted leading-relaxed line-clamp-3">
                          {String(doc.frontmatter.effect || 'Open om het effect te beschrijven.')}
                        </p>
                      </div>
                    )}

                    {category === 'npcs' && (
                      <div className="space-y-1 text-xs">
                        <div className="text-ink-muted">
                          <span className="font-semibold text-ink">Rol:</span>{' '}
                          {String(doc.frontmatter.role || '—')}
                        </div>
                        <div className="text-ink-muted">
                          <span className="font-semibold text-ink">Houding:</span>{' '}
                          {String(doc.frontmatter.attitude || '—')}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-sand/60 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1 min-w-0">
                      {tags.slice(0, 3).map((tag) => (
                        <span
                          key={String(tag)}
                          className="rounded-md bg-linen px-1.5 py-0.5 text-[10px] font-medium text-ink-muted"
                        >
                          #{String(tag)}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={`/editor/${category}/${doc.slug}`}
                      className="text-xs font-semibold text-amber-deep hover:underline shrink-0"
                    >
                      Bewerken
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Sticky Selection Bar */}
      {selected.length > 0 && (
        <div className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-40 rounded-2xl border border-sand-strong bg-ink text-white shadow-2xl px-4 py-2.5 flex items-center gap-3 flex-wrap justify-center">
          <span className="text-xs font-semibold">{selected.length} geselecteerd</span>
          <Link
            href={`/print?mode=cards&slugs=${encodeURIComponent(selected.join(','))}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-deep"
          >
            <Printer className="w-3.5 h-3.5" /> Print 3×3 Kaarten
          </Link>
          {supportsMinis && (
            <Link
              href={`/print?mode=standees&slugs=${encodeURIComponent(selected.join(','))}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-brand px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
            >
              <Printer className="w-3.5 h-3.5" /> Print Miniaturen
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCopyModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-brand px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            <Copy className="w-3.5 h-3.5" /> Kopieer naar wereld
          </button>
          <button
            type="button"
            onClick={() => setSelected([])}
            className="text-xs text-white/75 hover:text-white px-2 py-1"
          >
            Wis
          </button>
        </div>
      )}

      {supportsLibrary && (
        <TemplateLibraryModal
          open={libraryOpen}
          mode={category === 'heroes' ? 'heroes' : 'creatures'}
          onClose={() => setLibraryOpen(false)}
        />
      )}

      {lightboxDoc && (
        <ImageLightbox
          src={lightboxDoc.src}
          alt={lightboxDoc.alt}
          title={lightboxDoc.title}
          subtitle={lightboxDoc.subtitle}
          editHref={lightboxDoc.editHref}
          onClose={() => setLightboxDoc(null)}
        />
      )}
      <CopyToWorldModal
        open={copyModalOpen}
        items={selected.map((selSlug) => {
          const found = docs.find((d) => d.slug === selSlug);
          return {
            itemType: 'doc' as const,
            category,
            slug: selSlug,
            title: found?.displayTitle || selSlug,
          };
        })}
        onClose={() => setCopyModalOpen(false)}
      />
    </div>
  );
}

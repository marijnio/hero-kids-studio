'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Columns2,
  Eye,
  Link2,
  PenLine,
  Printer,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CATEGORY_SINGULAR, type DocCategory } from '@/lib/campaign/paths';
import type { CampaignDoc } from '@/lib/campaign/types';
import { useCampaign } from './CampaignProvider';
import { FrontmatterPanel } from './FrontmatterPanel';
import { MarkdownPreview } from './MarkdownPreview';
import { AiCopilotSidebar } from './AiCopilotSidebar';

type ViewMode = 'edit' | 'split' | 'preview';

export function EditorWorkspace({
  category,
  slug,
}: {
  category: DocCategory;
  slug: string;
}) {
  const router = useRouter();
  const { index, refresh, showToast } = useCampaign();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [doc, setDoc] = useState<CampaignDoc | null>(null);
  const [frontmatter, setFrontmatter] = useState<Record<string, unknown>>({});
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [aiOpen, setAiOpen] = useState(false);
  const [linkPickerOpen, setLinkPickerOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/docs/${category}/${slug}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Document not found.');
        if (!cancelled) {
          setDoc(data.doc);
          setFrontmatter(data.doc.frontmatter);
          setContent(data.doc.content);
          setDirty(false);
          setLoadError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Failed to load document.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [category, slug]);

  const handleSave = async () => {
    if (!doc || saving) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/docs/${category}/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frontmatter, content }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Save failed.');
      }
      setDoc(data.doc);
      setFrontmatter(data.doc.frontmatter);
      setContent(data.doc.content);
      setDirty(false);
      await refresh();
      showToast(`Saved ${data.doc.relativePath}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveHandlerRef = useRef(handleSave);
  useEffect(() => {
    saveHandlerRef.current = handleSave;
  });

  // Ctrl/Cmd + S keyboard shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void saveHandlerRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/docs/${category}/${slug}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Delete failed.');
      }
      await refresh();
      showToast(`Deleted ${slug}.md`, 'info');
      const fallback =
        category === 'rules' ? '/rules' : category === 'sessions' ? '/sessions' : `/vault/${category}`;
      router.push(fallback);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const insertWikiLink = (targetSlug: string) => {
    const snippet = `[[${targetSlug}]]`;
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => `${prev}${prev.endsWith(' ') || !prev ? '' : ' '}${snippet}`);
      setDirty(true);
      setLinkPickerOpen(false);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = content.slice(0, start) + snippet + content.slice(end);
    setContent(next);
    setDirty(true);
    setLinkPickerOpen(false);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  const backHref =
    category === 'rules' ? '/rules' : category === 'sessions' ? '/sessions' : `/vault/${category}`;
  const printHref =
    category === 'sessions'
      ? `/print?mode=session&slug=${slug}`
      : category === 'rules'
        ? '/print'
        : `/print?mode=cards&slugs=${slug}`;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="h-64 rounded-2xl bg-linen animate-pulse border border-sand" />
      </div>
    );
  }

  if (loadError || !doc) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16 space-y-4">
        <div className="rounded-2xl border border-crimson-brand/30 bg-crimson-soft/60 p-6 text-crimson-brand">
          <h1 className="font-display text-xl font-semibold">Document unavailable</h1>
          <p className="text-sm mt-1">{loadError || 'File not found.'}</p>
        </div>
        <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-deep hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to {CATEGORY_SINGULAR[category]} list
        </Link>
      </div>
    );
  }

  const displayTitle = String(
    category === 'sessions' || category === 'rules'
      ? frontmatter.title ?? doc.displayTitle
      : frontmatter.name ?? doc.displayTitle
  );

  return (
    <div className="px-4 md:px-6 py-5 space-y-4 max-w-[1600px] mx-auto">
      {/* Top Toolbar */}
      <header className="rounded-2xl border border-sand bg-cream px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={backHref}
            className="rounded-xl border border-sand bg-parchment p-2 text-ink-muted hover:text-ink hover:bg-linen shrink-0"
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-xl font-semibold text-ink truncate">
                {displayTitle}
              </h1>
              <span className="rounded-full bg-linen border border-sand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-muted">
                {CATEGORY_SINGULAR[category]}
              </span>
              {dirty && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2 py-0.5 text-[10px] font-bold text-amber-deep">
                  ● Unsaved
                </span>
              )}
            </div>
            <div className="text-[11px] font-mono text-ink-soft truncate">
              ./campaign/{doc.relativePath}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* View Toggle */}
          <div className="inline-flex rounded-xl border border-sand bg-linen/70 p-0.5">
            {[
              { key: 'edit', label: 'Edit', Icon: PenLine },
              { key: 'split', label: 'Split', Icon: Columns2 },
              { key: 'preview', label: 'Preview', Icon: Eye },
            ].map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setViewMode(key as ViewMode)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  viewMode === key ? 'bg-cream text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAiOpen((o) => !o)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              aiOpen
                ? 'bg-amber-soft border-amber-brand/45 text-amber-deep'
                : 'bg-cream border-sand text-ink hover:bg-linen'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> AI Co-Pilot
          </button>

          <Link
            href={printHref}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:bg-linen"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </Link>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-deep disabled:opacity-60 shadow-xs"
            title="Save changes (Ctrl/Cmd + S)"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save'}
          </button>

          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="rounded-xl border border-sand bg-cream p-1.5 text-ink-muted hover:text-crimson-brand hover:border-crimson-brand/40 hover:bg-crimson-soft/40"
            title="Delete file"
            aria-label="Delete file"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Editor Row + Optional AI Sidebar */}
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0 w-full space-y-4">
          {/* Frontmatter Form */}
          <FrontmatterPanel
            category={category}
            slug={slug}
            frontmatter={frontmatter}
            markdown={content}
            allDocs={index?.docs ?? []}
            onChange={(next) => {
              setFrontmatter(next);
              setDirty(true);
            }}
          />

          {/* Split-Pane Editor */}
          <div className="rounded-2xl border border-sand bg-cream overflow-hidden">
            {/* Editor Sub-bar */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-sand bg-linen/45 relative">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                Markdown Body · Supports GFM &amp; [[wiki-links]]
              </span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLinkPickerOpen((o) => !o)}
                  className="inline-flex items-center gap-1 rounded-lg border border-sand bg-cream px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-linen"
                >
                  <Link2 className="w-3 h-3 text-amber-brand" /> Insert [[Link]]
                </button>
                {linkPickerOpen && (
                  <div className="absolute right-0 top-full mt-1 z-30 w-64 max-h-64 overflow-y-auto rounded-xl border border-sand bg-cream shadow-xl p-1.5 space-y-0.5">
                    {(index?.docs ?? []).map((item) => (
                      <button
                        key={`${item.category}/${item.slug}`}
                        type="button"
                        onClick={() => insertWikiLink(item.slug)}
                        className="w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-linen"
                      >
                        <span className="truncate font-medium text-ink">{item.displayTitle}</span>
                        <span className="text-[10px] text-ink-soft ml-2">{item.category}</span>
                      </button>
                    ))}
                    {(index?.maps ?? []).map((m) => (
                      <button
                        key={`map/${m.slug}`}
                        type="button"
                        onClick={() => insertWikiLink(m.slug)}
                        className="w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-linen"
                      >
                        <span className="truncate font-medium text-ink">{m.title}</span>
                        <span className="text-[10px] text-ink-soft ml-2">map</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div
              className={`grid min-h-[460px] ${
                viewMode === 'split' ? 'grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-sand' : 'grid-cols-1'
              }`}
            >
              {(viewMode === 'edit' || viewMode === 'split') && (
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value);
                    setDirty(true);
                  }}
                  spellCheck
                  placeholder="Write lore, encounters, and [[wiki-links]]..."
                  className="w-full min-h-[460px] resize-y bg-[#fffef9] p-5 font-mono text-[13px] leading-relaxed text-ink focus:outline-none"
                />
              )}

              {(viewMode === 'preview' || viewMode === 'split') && (
                <div className="p-5 overflow-y-auto max-h-[680px] bg-cream">
                  {content.trim() ? (
                    <MarkdownPreview markdown={content} />
                  ) : (
                    <p className="text-sm text-ink-soft italic">Nothing written yet.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Backlinks ("Referenced In") */}
          <section className="rounded-2xl border border-sand bg-cream p-4 space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Referenced In ({doc.backlinks.length})
            </h2>
            {doc.backlinks.length === 0 ? (
              <p className="text-xs text-ink-soft">
                No other files link to <code className="bg-linen px-1 rounded">[[{doc.slug}]]</code> yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {doc.backlinks.map((ref, idx) => {
                  const href =
                    ref.sourceCategory === 'maps'
                      ? `/maps/${ref.sourceSlug}`
                      : `/editor/${ref.sourceCategory}/${ref.sourceSlug}`;
                  return (
                    <Link
                      key={`${ref.sourceCategory}-${ref.sourceSlug}-${idx}`}
                      href={href}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-parchment px-3 py-1.5 text-xs font-medium text-ink hover:border-amber-brand/45 hover:bg-amber-soft/40 transition-colors"
                    >
                      <span className="text-[10px] font-bold uppercase text-ink-soft">
                        {ref.sourceCategory}
                      </span>
                      <span>{ref.sourceTitle}</span>
                      {ref.detail && (
                        <span className="text-[10px] text-amber-deep">({ref.detail})</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Collapsible AI Co-Pilot Sidebar */}
        <AiCopilotSidebar
          open={aiOpen}
          onClose={() => setAiOpen(false)}
          category={category}
          slug={slug}
          title={displayTitle}
          markdown={content}
          onAppendMarkdown={(addition) => {
            setContent((prev) => `${prev.trimEnd()}\n\n${addition.trim()}\n`);
            setDirty(true);
          }}
          onReplaceMarkdown={(replacement) => {
            setContent(replacement);
            setDirty(true);
          }}
        />
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-sand bg-cream p-5 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-semibold text-ink">
              Delete &ldquo;{displayTitle}&rdquo;?
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              This will permanently remove <code>./campaign/{doc.relativePath}</code> from your
              local disk.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl px-3.5 py-2 text-xs font-semibold text-ink-muted hover:bg-linen"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-xl bg-crimson-brand px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Delete File
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

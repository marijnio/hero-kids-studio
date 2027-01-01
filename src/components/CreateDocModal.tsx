'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Plus } from 'lucide-react';
import { CATEGORY_SINGULAR, DOC_CATEGORIES, type DocCategory } from '@/lib/campaign/paths';
import { worldFetch } from '@/lib/world-fetch';
import { useCampaign } from './CampaignProvider';

function CreateDocDialog({
  initialCategory,
  onClose,
}: {
  initialCategory: DocCategory;
  onClose: () => void;
}) {
  const { refresh, showToast } = useCampaign();
  const router = useRouter();

  const [category, setCategory] = useState<DocCategory>(initialCategory);
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Vul een naam of titel in.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await worldFetch(`/api/docs/${category}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Kon bestand niet aanmaken.');
      }
      await refresh();
      onClose();
      showToast(`${CATEGORY_SINGULAR[category]} aangemaakt: ${data.doc.displayTitle}`);
      router.push(`/editor/${category}/${data.doc.slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Aanmaken mislukt.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-doc-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-sand bg-cream shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-sand/80 bg-linen/60">
          <h2 id="create-doc-title" className="font-display text-lg font-semibold text-ink">
            Nieuw {CATEGORY_SINGULAR[category].toLowerCase()} aanmaken
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-sand/50 hover:text-ink"
            aria-label="Sluit venster"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="create-doc-category" className="block text-xs font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Categorie
            </label>
            <select
              id="create-doc-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as DocCategory)}
              className="w-full rounded-xl border border-sand bg-parchment/60 px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-brand/40"
            >
              {DOC_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_SINGULAR[cat]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="create-doc-name" className="block text-xs font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              {category === 'sessions' || category === 'rules' ? 'Titel' : 'Naam'}
            </label>
            <input
              id="create-doc-name"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                category === 'creatures'
                  ? 'bijv. Modderkikker'
                  : category === 'items'
                    ? 'bijv. Fluisterkompas'
                    : category === 'npcs'
                      ? 'bijv. Bart de Das'
                      : category === 'sessions'
                        ? 'bijv. Het Lantaarnfeest'
                        : 'Vul titel in...'
              }
              className="w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-amber-brand/40"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-crimson-brand bg-crimson-soft/70 border border-crimson-brand/25 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm font-medium text-ink-muted hover:bg-linen transition-colors"
            >
              Annuleren
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-amber-deep disabled:opacity-60 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {submitting ? 'Aanmaken...' : `${CATEGORY_SINGULAR[category]} aanmaken`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreateDocModal() {
  const { createModalCategory, closeCreateModal } = useCampaign();
  if (!createModalCategory) return null;
  return (
    <CreateDocDialog
      key={createModalCategory}
      initialCategory={createModalCategory}
      onClose={closeCreateModal}
    />
  );
}

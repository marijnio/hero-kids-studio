'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Map as MapIcon, MapPin, Plus, Printer, Upload, X, ArrowRight } from 'lucide-react';
import { useCampaign } from '@/components/CampaignProvider';

export default function MapsPage() {
  const { index, loading, refresh, showToast } = useCampaign();
  const router = useRouter();

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (title.trim()) formData.append('slug', `${title.trim()}-kaart`);
      const res = await fetch('/api/assets/upload', { method: 'POST', body: formData });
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
      const res = await fetch('/api/maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), image: imageUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Kon plattegrond niet aanmaken.');
      await refresh();
      setCreateOpen(false);
      setTitle('');
      setImageUrl('');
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
            Dubbellaagse Cartografie · ./campaign/maps/
          </div>
          <h1 className="font-display text-3xl font-semibold text-ink">Interactieve Plattegronden</h1>
          <p className="text-sm text-ink-muted mt-1">
            Plaats genummerde pinnen gekoppeld aan monsters, personages of buit — wissel schoon
            tussen Spelerskaart en Spelleider-sleutelkaart.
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

      {loading && !index ? (
        <div className="h-64 rounded-2xl bg-linen animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(index?.maps ?? []).map((map) => (
            <div
              key={map.slug}
              className="rounded-2xl border border-sand bg-cream overflow-hidden hover:border-sand-strong hover:shadow-md transition-all flex flex-col"
            >
              <Link href={`/maps/${map.slug}`} className="relative aspect-[4/3] bg-linen overflow-hidden block">
                {map.image ? (
                  <img
                    src={map.image}
                    alt={map.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center text-ink-soft gap-2">
                    <MapIcon className="w-10 h-10 opacity-40" />
                    <span className="text-xs">Nog geen kaartafbeelding</span>
                  </div>
                )}
                <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-cream/95 border border-sand px-2.5 py-1 text-xs font-semibold text-ink shadow-xs">
                  <MapPin className="w-3.5 h-3.5 text-amber-brand" /> {map.pins.length} pinnen
                </span>
              </Link>

              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/maps/${map.slug}`}
                    className="font-display text-xl font-semibold text-ink hover:text-amber-deep truncate block"
                  >
                    {map.title}
                  </Link>
                  <div className="text-[11px] font-mono text-ink-soft">
                    ./campaign/maps/{map.slug}.yaml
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
          ))}
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-2xl border border-sand bg-cream shadow-2xl overflow-hidden">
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
            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted mb-1">
                  Titel
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="bijv. Fluistergrotten"
                  className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Afbeelding uploaden (optioneel)
                </label>
                <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-sand-strong bg-parchment/60 px-4 py-4 text-xs font-semibold text-ink-muted hover:border-amber-brand cursor-pointer">
                  <Upload className="w-4 h-4" />
                  {uploading ? 'Uploaden...' : imageUrl ? 'Vervang afbeelding' : 'Kies PNG / JPG / WebP'}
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
                    className="h-32 w-full object-cover rounded-xl border border-sand"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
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
                  {creating ? 'Aanmaken...' : 'Aanmaken'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  FilePlus2,
  Loader2,
  ScrollText,
  Settings,
  Sparkles,
  FilePenLine,
} from 'lucide-react';
import { CATEGORY_LABELS, type DocCategory } from '@/lib/campaign/paths';
import { worldFetch } from '@/lib/world-fetch';
import { useCampaign } from './CampaignProvider';
import { MarkdownPreview } from './MarkdownPreview';

interface RecapProposal {
  id: string;
  actionType: 'create_entity' | 'append_to_doc' | 'save_session_summary';
  category: DocCategory;
  slug: string;
  title: string;
  reason: string;
  frontmatter?: Record<string, unknown>;
  markdown: string;
  applied?: boolean;
}

export function RecapParserClient() {
  const { index, aiStatus, refresh, showToast } = useCampaign();
  const [notes, setNotes] = useState('');
  const [targetSessionSlug, setTargetSessionSlug] = useState('');
  const [sessionTitle, setSessionTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);
  const [summary, setSummary] = useState('');
  const [proposals, setProposals] = useState<RecapProposal[]>([]);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const handleParse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    setLoading(true);
    setError(null);
    setProposals([]);
    setSummary('');
    try {
      const res = await worldFetch('/api/ai/recap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes,
          targetSessionSlug: targetSessionSlug || undefined,
          sessionTitle: sessionTitle.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError({ code: data.code, message: data.error || 'Kon notities niet verwerken.' });
        return;
      }
      setSummary(data.summary || '');
      setProposals(data.proposals || []);
    } catch (err) {
      setError({ message: err instanceof Error ? err.message : 'Netwerkfout.' });
    } finally {
      setLoading(false);
    }
  };

  const applyProposal = async (proposal: RecapProposal) => {
    setApplyingId(proposal.id);
    try {
      if (proposal.actionType === 'append_to_doc') {
        const res = await worldFetch(`/api/docs/${proposal.category}/${proposal.slug}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'append',
            appendMarkdown: proposal.markdown,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Aanvullen mislukt.');
      } else {
        const res = await worldFetch(`/api/docs/${proposal.category}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: proposal.title,
            slug: proposal.slug,
            frontmatter: proposal.frontmatter,
            content: proposal.markdown,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Aanmaken mislukt.');
      }
      setProposals((prev) =>
        prev.map((p) => (p.id === proposal.id ? { ...p, applied: true } : p))
      );
      await refresh();
      showToast(`Toegepast: ${proposal.title}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Toepassen mislukt.', 'error');
    } finally {
      setApplyingId(null);
    }
  };

  const applyAllRemaining = async () => {
    for (const p of proposals) {
      if (!p.applied) {
        await applyProposal(p);
      }
    }
  };

  const remaining = proposals.filter((p) => !p.applied).length;

  return (
    <div className="max-w-5xl mx-auto px-5 md:px-8 py-7 space-y-6">
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-amber-brand">
          Veilige Goedkeuring · AI Schrijfkamer
        </div>
        <h1 className="font-display text-3xl font-semibold text-ink flex items-center gap-2.5 mt-0.5">
          <ScrollText className="w-7 h-7 text-amber-brand" />
          Verslag-parser
        </h1>
        <p className="text-sm text-ink-muted mt-1 max-w-2xl">
          Plak je ruwe aantekeningen na een speelsessie. De AI stelt een overzichtelijke checklist
          voor met nieuwe personages, buit, aanvullingen en sessieverslagen — niets wordt zonder
          jouw klik overschreven.
        </p>
      </div>

      {!aiStatus?.textConfigured && (
        <div className="rounded-2xl border border-amber-brand/35 bg-amber-soft/55 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm text-amber-deep">
            <strong>Lokale modus (geen AI-sleutel gevonden):</strong> Voeg{' '}
            <code className="bg-white/75 px-1.5 py-0.5 rounded text-xs">OPENAI_API_KEY</code> of{' '}
            <code className="bg-white/75 px-1.5 py-0.5 rounded text-xs">GEMINI_API_KEY</code> toe
            aan <code className="bg-white/75 px-1.5 py-0.5 rounded text-xs">.env.local</code> om
            automatisch verslagen te verwerken.
          </div>
          <Link
            href="/settings"
            className="inline-flex items-center gap-1.5 rounded-xl bg-cream border border-amber-brand/30 px-3.5 py-2 text-xs font-semibold text-amber-deep hover:bg-white shrink-0"
          >
            <Settings className="w-3.5 h-3.5" /> Provider instellen
          </Link>
        </div>
      )}

      <form onSubmit={handleParse} className="rounded-2xl border border-sand bg-cream p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted mb-1">
              Doelsessie (optioneel)
            </label>
            <select
              value={targetSessionSlug}
              onChange={(e) => setTargetSessionSlug(e.target.value)}
              className="w-full rounded-xl border border-sand bg-parchment/60 px-3 py-2 text-sm text-ink"
            >
              <option value="">Maak een nieuw sessieverslag aan</option>
              {(index?.byCategory.sessions ?? []).map((s) => (
                <option key={s.slug} value={s.slug}>
                  #{String(s.frontmatter.session_number ?? '?')} — {s.displayTitle}
                </option>
              ))}
            </select>
          </div>
          {!targetSessionSlug && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted mb-1">
                Titel nieuwe sessie (optioneel)
              </label>
              <input
                type="text"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="bijv. De Verzonken Klokkentoren"
                className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
            Ruwe aantekeningen na de sessie
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={8}
            placeholder={`Voorbeeld: "De kinderen sloten vriendschap met Bart de Das (knorrige bakker) en kregen een Gloeiende Eikel (1 gebruik: licht + genees alle schade). Leo gooide twee zessen over de modderplas! Snaggle verklapte dat de Moerasgolem bang is voor onweer..."`}
            className="w-full rounded-xl border border-sand bg-white p-3.5 text-sm text-ink leading-relaxed placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
          />
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={loading || notes.trim().length < 10}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-deep disabled:opacity-55 shadow-xs"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Aantekeningen analyseren...' : 'Verwerk sessienotities'}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-2xl border border-crimson-brand/30 bg-crimson-soft/60 p-4 text-sm text-crimson-brand">
          <strong className="block mb-0.5">
            {error.code === 'AI_NOT_CONFIGURED' ? 'AI-sleutel nodig' : 'Kon notities niet verwerken'}
          </strong>
          {error.message}
        </div>
      )}

      {proposals.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Voorgestelde updates ({proposals.length})
              </h2>
              {summary && <p className="text-sm text-ink-muted mt-0.5">{summary}</p>}
            </div>
            {remaining > 1 && (
              <button
                type="button"
                onClick={applyAllRemaining}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-brand px-4 py-2 text-xs font-semibold text-white hover:opacity-90 shrink-0"
              >
                <Check className="w-3.5 h-3.5" /> Alles toepassen ({remaining})
              </button>
            )}
          </div>

          <div className="space-y-3">
            {proposals.map((p) => (
              <div
                key={p.id}
                className={`rounded-2xl border bg-cream p-5 space-y-3 transition-colors ${
                  p.applied ? 'border-emerald-brand/40 bg-emerald-soft/20' : 'border-sand'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          p.actionType === 'append_to_doc'
                            ? 'bg-indigo-soft text-indigo-brand'
                            : 'bg-amber-soft text-amber-deep'
                        }`}
                      >
                        {p.actionType === 'append_to_doc' ? (
                          <FilePenLine className="w-3 h-3" />
                        ) : (
                          <FilePlus2 className="w-3 h-3" />
                        )}
                        {p.actionType === 'append_to_doc'
                          ? `Aanvullen: ${CATEGORY_LABELS[p.category]}/${p.slug}.md`
                          : `Nieuw: ${CATEGORY_LABELS[p.category]}/${p.slug}.md`}
                      </span>
                      <h3 className="font-display text-lg font-semibold text-ink">{p.title}</h3>
                    </div>
                    {p.reason && <p className="text-xs text-ink-muted">{p.reason}</p>}
                  </div>

                  {p.applied ? (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-soft px-3 py-1.5 text-xs font-bold text-emerald-brand shrink-0">
                      <Check className="w-3.5 h-3.5" /> Toegepast
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={applyingId === p.id}
                      onClick={() => applyProposal(p)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-brand px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 shrink-0"
                    >
                      {applyingId === p.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      {p.actionType === 'append_to_doc' ? 'Aanvulling toepassen' : 'Bestand aanmaken'}
                    </button>
                  )}
                </div>

                {p.frontmatter && Object.keys(p.frontmatter).length > 0 && (
                  <pre className="rounded-xl bg-parchment border border-sand p-2.5 text-[11px] font-mono overflow-x-auto text-ink">
                    {JSON.stringify(p.frontmatter, null, 2)}
                  </pre>
                )}

                <div className="rounded-xl bg-white border border-sand p-3">
                  <MarkdownPreview markdown={p.markdown} compact />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

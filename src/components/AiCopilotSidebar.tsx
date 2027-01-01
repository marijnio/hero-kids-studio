'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Check,
  Loader2,
  Plus,
  Replace,
  Send,
  Settings,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { CATEGORY_SINGULAR, type DocCategory } from '@/lib/campaign/paths';
import { worldFetch } from '@/lib/world-fetch';
import { useCampaign } from './CampaignProvider';
import { MarkdownPreview } from './MarkdownPreview';

interface AiCopilotSidebarProps {
  open: boolean;
  onClose: () => void;
  category: DocCategory;
  slug: string;
  title: string;
  markdown: string;
  onAppendMarkdown: (addition: string) => void;
  onReplaceMarkdown: (replacement: string) => void;
}

interface ProposalResult {
  resultType: 'markdown' | 'entity';
  contextSources: string[];
  markdown: string;
  targetCategory?: 'creatures' | 'items';
  suggestedSlug?: string;
  frontmatter?: Record<string, unknown>;
  designNotes?: string;
}

export function AiCopilotSidebar({
  open,
  onClose,
  category,
  slug,
  title,
  markdown,
  onAppendMarkdown,
  onReplaceMarkdown,
}: AiCopilotSidebarProps) {
  const { aiStatus, refresh, showToast } = useCampaign();
  const router = useRouter();

  const [customPrompt, setCustomPrompt] = useState('');
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);
  const [proposal, setProposal] = useState<ProposalResult | null>(null);
  const [creating, setCreating] = useState(false);

  if (!open) return null;

  const runAction = async (
    action: 'expand_lore' | 'brainstorm_session' | 'generate_creature' | 'generate_item' | 'custom'
  ) => {
    setLoadingAction(action);
    setError(null);
    try {
      const res = await worldFetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          category,
          slug,
          title,
          currentMarkdown: markdown,
          userPrompt: customPrompt.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError({ code: data.code, message: data.error || 'AI-aanvraag mislukt.' });
        return;
      }
      setProposal({
        resultType: data.resultType,
        contextSources: data.contextSources || [],
        markdown: data.markdown || '',
        targetCategory: data.targetCategory,
        suggestedSlug: data.suggestedSlug,
        frontmatter: data.frontmatter,
        designNotes: data.designNotes,
      });
    } catch (err) {
      setError({ message: err instanceof Error ? err.message : 'Netwerkfout.' });
    } finally {
      setLoadingAction(null);
    }
  };

  const handleCreateEntity = async () => {
    if (!proposal || proposal.resultType !== 'entity' || !proposal.targetCategory) return;
    setCreating(true);
    try {
      const entityName = String(proposal.frontmatter?.name || proposal.suggestedSlug || 'Nieuwe Creatie');
      const res = await worldFetch(`/api/docs/${proposal.targetCategory}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: entityName,
          slug: proposal.suggestedSlug,
          frontmatter: proposal.frontmatter,
          content: proposal.markdown,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Kon bestand niet aanmaken.');
      }
      await refresh();
      showToast(`Aangemaakt: ${data.doc.displayTitle}`);
      setProposal(null);
      router.push(`/editor/${proposal.targetCategory}/${data.doc.slug}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Kon bestand niet aanmaken.', 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <aside className="no-print w-full lg:w-[360px] shrink-0 rounded-2xl border border-sand bg-cream flex flex-col max-h-[82vh] overflow-hidden shadow-xs">
      <div className="flex items-center justify-between px-4 py-3 border-b border-sand bg-linen/60">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-brand" />
          <h2 className="font-display font-semibold text-sm text-ink">AI Schrijfkamer</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-ink-muted hover:bg-sand/50"
          aria-label="Sluit AI Schrijfkamer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!aiStatus?.textConfigured && (
          <div className="rounded-xl border border-amber-brand/35 bg-amber-soft/60 p-3 space-y-1.5 text-xs text-amber-deep">
            <div className="font-bold">AI-sleutel niet ingesteld</div>
            <p className="leading-relaxed">
              De studio werkt volledig lokaal! Voeg{' '}
              <code className="bg-white/70 px-1 rounded">OPENAI_API_KEY</code> of{' '}
              <code className="bg-white/70 px-1 rounded">GEMINI_API_KEY</code> toe aan{' '}
              <code className="bg-white/70 px-1 rounded">.env.local</code> voor live AI-hulp.
            </p>
            <Link href="/settings" className="inline-flex items-center gap-1 font-semibold underline">
              <Settings className="w-3 h-3" /> Bekijk provider-instellingen
            </Link>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
            Automatische Context-injectie
          </div>
          <div className="flex flex-wrap gap-1">
            <span className="rounded-md bg-linen px-2 py-0.5 text-[10px] font-medium text-ink-muted">
              Hero Kids Basisregels (NL)
            </span>
            <span className="rounded-md bg-emerald-soft text-emerald-brand px-2 py-0.5 text-[10px] font-semibold">
              house-rules.md (monsters/items)
            </span>
            <span className="rounded-md bg-indigo-soft text-indigo-brand px-2 py-0.5 text-[10px] font-semibold">
              laatste 3 sessies (verhaal)
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
            Snelle Acties
          </div>
          <button
            type="button"
            disabled={loadingAction !== null}
            onClick={() => runAction('expand_lore')}
            className="w-full flex items-center gap-2 rounded-xl border border-sand bg-parchment/70 px-3 py-2 text-xs font-semibold text-ink hover:border-amber-brand/45 hover:bg-amber-soft/40 transition-colors disabled:opacity-50"
          >
            {loadingAction === 'expand_lore' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5 text-amber-brand" />}
            Lore uitbreiden &amp; haakjes bedenken
          </button>

          <button
            type="button"
            disabled={loadingAction !== null}
            onClick={() => runAction('brainstorm_session')}
            className="w-full flex items-center gap-2 rounded-xl border border-sand bg-parchment/70 px-3 py-2 text-xs font-semibold text-ink hover:border-amber-brand/45 hover:bg-amber-soft/40 transition-colors disabled:opacity-50"
          >
            {loadingAction === 'brainstorm_session' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-indigo-brand" />}
            Bedenk 3 richtingen voor volgende sessie
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loadingAction !== null}
              onClick={() => runAction('generate_creature')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-sand bg-parchment/70 px-2.5 py-2 text-[11px] font-semibold text-ink hover:border-crimson-brand/40 hover:bg-crimson-soft/40 transition-colors disabled:opacity-50"
            >
              {loadingAction === 'generate_creature' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3 text-crimson-brand" />}
              Nieuw Monster
            </button>
            <button
              type="button"
              disabled={loadingAction !== null}
              onClick={() => runAction('generate_item')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-sand bg-parchment/70 px-2.5 py-2 text-[11px] font-semibold text-ink hover:border-emerald-brand/40 hover:bg-emerald-soft/40 transition-colors disabled:opacity-50"
            >
              {loadingAction === 'generate_item' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3 text-emerald-brand" />}
              Nieuw Voorwerp
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
            Eigen instructie (optioneel)
          </label>
          <textarea
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            rows={2}
            placeholder="bijv. Een gekke kikker-koopman die dol is op raadsels..."
            className="w-full rounded-xl border border-sand bg-white px-3 py-2 text-xs text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-amber-brand/35"
          />
          <button
            type="button"
            disabled={loadingAction !== null || !customPrompt.trim()}
            onClick={() => runAction('custom')}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-ink px-3 py-2 text-xs font-semibold text-white hover:bg-ink/85 disabled:opacity-45"
          >
            {loadingAction === 'custom' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Vraag AI Schrijfkamer
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-crimson-brand/30 bg-crimson-soft/60 p-3 text-xs text-crimson-brand">
            <div className="font-semibold mb-0.5">
              {error.code === 'AI_NOT_CONFIGURED' ? 'Provider niet ingesteld' : 'Fout bij genereren'}
            </div>
            <p>{error.message}</p>
          </div>
        )}

        {proposal && (
          <div className="rounded-2xl border border-emerald-brand/40 bg-emerald-soft/25 p-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-brand">
                Voorstel — Controleer vóór toepassen
              </span>
              <button
                type="button"
                onClick={() => setProposal(null)}
                className="text-ink-soft hover:text-ink"
                aria-label="Sluit voorstel"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {proposal.contextSources.length > 0 && (
              <div className="text-[10px] text-ink-muted">
                Gebruikte context: {proposal.contextSources.slice(0, 5).join(', ')}
                {proposal.contextSources.length > 5 ? ` +${proposal.contextSources.length - 5}` : ''}
              </div>
            )}

            {proposal.resultType === 'entity' && proposal.frontmatter && (
              <pre className="rounded-lg bg-white border border-sand p-2 text-[10px] font-mono overflow-x-auto text-ink">
                {JSON.stringify(proposal.frontmatter, null, 2)}
              </pre>
            )}

            {proposal.designNotes && (
              <p className="text-[11px] italic text-emerald-brand bg-white/80 rounded-lg px-2.5 py-1.5 border border-emerald-brand/20">
                {proposal.designNotes}
              </p>
            )}

            <div className="max-h-56 overflow-y-auto rounded-lg bg-white border border-sand p-2.5">
              <MarkdownPreview markdown={proposal.markdown} compact />
            </div>

            <div className="flex flex-wrap gap-2">
              {proposal.resultType === 'entity' && proposal.targetCategory ? (
                <button
                  type="button"
                  disabled={creating}
                  onClick={handleCreateEntity}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-brand px-3 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                >
                  <Check className="w-3.5 h-3.5" />
                  {creating ? 'Aanmaken...' : `${CATEGORY_SINGULAR[proposal.targetCategory]} aanmaken`}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onAppendMarkdown(proposal.markdown);
                      setProposal(null);
                      showToast('Toegevoegd aan concept — klik Opslaan om te bewaren.', 'info');
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-brand px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <Plus className="w-3.5 h-3.5" /> Toevoegen
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onReplaceMarkdown(proposal.markdown);
                      setProposal(null);
                      showToast('Concepttekst vervangen — klik Opslaan om te bewaren.', 'info');
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-sand bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-linen"
                  >
                    <Replace className="w-3.5 h-3.5" /> Vervangen
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

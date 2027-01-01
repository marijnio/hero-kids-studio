'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Copy, Check, ImagePlus, Loader2, Sparkles, Upload, X, Settings } from 'lucide-react';
import { worldFetch } from '@/lib/world-fetch';
import { useCampaign } from './CampaignProvider';

interface EntityArtActionsProps {
  targetType?: 'doc' | 'map';
  category?: string;
  slug: string;
  name: string;
  description: string;
  extraPayload?: Record<string, unknown>;
  onImageUpdated: (rawImageUrl: string) => void;
  compact?: boolean;
}

export function EntityArtActions({
  targetType = 'doc',
  category,
  slug,
  name,
  description,
  extraPayload,
  onImageUpdated,
  compact = false,
}: EntityArtActionsProps) {
  const { showToast, refresh } = useCampaign();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [generating, setGenerating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [promptModal, setPromptModal] = useState<{
    message: string;
    composedPrompt: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await worldFetch('/api/ai/generate-art', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType,
          category,
          slug,
          name,
          description,
          ...(extraPayload ?? {}),
        }),
      });
      const data = await res.json();

      if (res.status === 503 && data.code === 'AI_NOT_CONFIGURED') {
        setPromptModal({
          message: data.error,
          composedPrompt: data.composedPrompt || '',
        });
        return;
      }

      if (!res.ok) {
        if (data.composedPrompt) {
          setPromptModal({
            message: data.error || 'Illustratie genereren mislukt.',
            composedPrompt: data.composedPrompt,
          });
        } else {
          showToast(data.error || 'Illustratie genereren mislukt.', 'error');
        }
        return;
      }

      onImageUpdated(data.rawImageUrl);
      await refresh();
      showToast('Illustratie opgeslagen in de actieve wereld');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Netwerkfout.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('slug', slug);
      const res = await worldFetch('/api/assets/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Uploaden mislukt.');
      }
      onImageUpdated(data.url);
      showToast('Afbeelding geüpload! Sla op om de wijziging vast te leggen.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Uploaden mislukt.', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCopyPrompt = async () => {
    if (!promptModal?.composedPrompt) return;
    try {
      await navigator.clipboard.writeText(promptModal.composedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Kon niet naar klembord kopiëren.', 'error');
    }
  };

  return (
    <>
      <div className="inline-flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={generating}
          className={`inline-flex items-center gap-1.5 rounded-lg border border-amber-brand/35 bg-amber-soft text-amber-deep font-semibold hover:bg-amber-brand hover:text-white transition-colors disabled:opacity-60 ${
            compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 text-xs'
          }`}
          title="Genereer passende illustratie met de tekenstijl uit config.yaml"
        >
          {generating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          <span>{generating ? 'Bezig...' : 'Genereer Illustratie'}</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className={`inline-flex items-center gap-1.5 rounded-lg border border-sand bg-cream text-ink font-medium hover:bg-linen transition-colors disabled:opacity-60 ${
            compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 text-xs'
          }`}
          title="Upload een eigen afbeelding naar de actieve wereld"
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5" />
          )}
          <span>{uploading ? 'Uploaden...' : 'Upload'}</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {promptModal && (
        <div
          className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-ink/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-sand bg-cream shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-sand bg-amber-soft/50">
              <div className="flex items-center gap-2 text-amber-deep">
                <ImagePlus className="w-4 h-4" />
                <h3 className="font-display font-semibold text-base">
                  Tekenprompt Klaar voor Gebruik
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPromptModal(null)}
                className="p-1 rounded-lg hover:bg-sand/50 text-ink-muted"
                aria-label="Sluit venster"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-ink-muted leading-relaxed">
                {promptModal.message}
              </p>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Samengestelde prompt (inclusief config.yaml tekenstijl)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="inline-flex items-center gap-1 rounded-md border border-sand bg-white px-2.5 py-1 text-xs font-semibold text-ink hover:bg-linen"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-brand" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Gekopieerd!' : 'Kopieer Prompt'}
                  </button>
                </div>
                <textarea
                  readOnly
                  value={promptModal.composedPrompt}
                  rows={5}
                  className="w-full rounded-xl border border-sand bg-parchment px-3 py-2.5 text-xs font-mono text-ink focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <Link
                  href="/settings"
                  onClick={() => setPromptModal(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-deep hover:underline"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Tekenstijl &amp; AI-provider instellen
                </Link>
                <button
                  type="button"
                  onClick={() => setPromptModal(null)}
                  className="rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink/85"
                >
                  Klaar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

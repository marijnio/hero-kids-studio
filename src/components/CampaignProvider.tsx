'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { AiStatus, CampaignIndex } from '@/lib/campaign/types';
import type { DocCategory } from '@/lib/campaign/paths';

interface CampaignContextValue {
  index: CampaignIndex | null;
  aiStatus: AiStatus | null;
  authEnabled: boolean;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<CampaignIndex | null>;
  createModalCategory: DocCategory | null;
  openCreateModal: (category: DocCategory) => void;
  closeCreateModal: () => void;
  toast: { message: string; tone: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const CampaignContext = createContext<CampaignContextValue | null>(null);

export function CampaignProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [index, setIndex] = useState<CampaignIndex | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [authEnabled, setAuthEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createModalCategory, setCreateModalCategory] = useState<DocCategory | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'error' | 'info';
  } | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'success') => {
      setToast({ message, tone });
      setTimeout(() => {
        setToast((current) => (current?.message === message ? null : current));
      }, 3600);
    },
    []
  );

  const refresh = useCallback(async (): Promise<CampaignIndex | null> => {
    try {
      const res = await fetch('/api/campaign', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Kon campagne niet laden.');
      }
      setIndex(data.index);
      setAiStatus(data.aiStatus);
      setAuthEnabled(Boolean(data.authEnabled));
      setError(null);
      return data.index;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kan de lokale campagne-API niet bereiken.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (pathname === '/login') {
      return;
    }
    let cancelled = false;
    fetch('/api/campaign', { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Kon campagne niet laden.');
        if (!cancelled) {
          setIndex(data.index);
          setAiStatus(data.aiStatus);
          setAuthEnabled(Boolean(data.authEnabled));
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Kan de lokale campagne-API niet bereiken.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const openCreateModal = useCallback((category: DocCategory) => {
    setCreateModalCategory(category);
  }, []);

  const closeCreateModal = useCallback(() => {
    setCreateModalCategory(null);
  }, []);

  return (
    <CampaignContext.Provider
      value={{
        index,
        aiStatus,
        authEnabled,
        loading: pathname === '/login' ? false : loading,
        error,
        refresh,
        createModalCategory,
        openCreateModal,
        closeCreateModal,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className={`no-print print:hidden fixed bottom-5 right-5 z-[100] rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg border transition-all ${
            toast.tone === 'error'
              ? 'bg-crimson-soft text-crimson-brand border-crimson-brand/30'
              : toast.tone === 'info'
                ? 'bg-indigo-soft text-indigo-brand border-indigo-brand/30'
                : 'bg-emerald-soft text-emerald-brand border-emerald-brand/30'
          }`}
        >
          {toast.message}
        </div>
      )}
    </CampaignContext.Provider>
  );
}

export function useCampaign() {
  const ctx = useContext(CampaignContext);
  if (!ctx) {
    throw new Error('useCampaign must be used inside CampaignProvider.');
  }
  return ctx;
}

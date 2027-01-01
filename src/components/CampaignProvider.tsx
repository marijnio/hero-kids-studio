'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type {
  AiStatus,
  CampaignIndex,
  WorldSummary,
  WorldTemplateId,
} from '@/lib/campaign/types';
import type { DocCategory } from '@/lib/campaign/paths';
import { setClientWorldId, worldFetch } from '@/lib/world-fetch';

export interface CreateWorldPreset {
  mode?: WorldTemplateId | 'clone';
  sourceWorldId?: string;
}

interface CampaignContextValue {
  index: CampaignIndex | null;
  worlds: WorldSummary[];
  activeWorldId: string | null;
  aiStatus: AiStatus | null;
  authEnabled: boolean;
  loading: boolean;
  error: string | null;
  refresh: (worldIdOverride?: string) => Promise<CampaignIndex | null>;
  switchWorld: (worldId: string, redirectPath?: string) => Promise<void>;
  applyWorldResponse: (payload: {
    activeWorldId?: string;
    index?: CampaignIndex;
    worlds?: WorldSummary[];
  }) => void;
  createModalCategory: DocCategory | null;
  openCreateModal: (category: DocCategory) => void;
  closeCreateModal: () => void;
  createWorldModalOpen: boolean;
  createWorldPreset: CreateWorldPreset | null;
  openCreateWorldModal: (preset?: CreateWorldPreset) => void;
  closeCreateWorldModal: () => void;
  toast: { message: string; tone: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const CampaignContext = createContext<CampaignContextValue | null>(null);

export function CampaignProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [index, setIndex] = useState<CampaignIndex | null>(null);
  const [worlds, setWorlds] = useState<WorldSummary[]>([]);
  const [activeWorldId, setActiveWorldId] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [authEnabled, setAuthEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createModalCategory, setCreateModalCategory] = useState<DocCategory | null>(null);
  const [createWorldModalOpen, setCreateWorldModalOpen] = useState(false);
  const [createWorldPreset, setCreateWorldPreset] = useState<CreateWorldPreset | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'error' | 'info';
  } | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'success') => {
      setToast({ message, tone });
      setTimeout(() => {
        setToast((current) => (current?.message === message ? null : current));
      }, 3800);
    },
    []
  );

  const applyWorldResponse = useCallback(
    (payload: {
      activeWorldId?: string;
      index?: CampaignIndex;
      worlds?: WorldSummary[];
    }) => {
      if (payload.activeWorldId) {
        setClientWorldId(payload.activeWorldId);
        setActiveWorldId(payload.activeWorldId);
      }
      if (payload.index) {
        setIndex(payload.index);
      }
      if (payload.worlds) {
        setWorlds(payload.worlds);
      }
    },
    []
  );

  const refresh = useCallback(
    async (worldIdOverride?: string): Promise<CampaignIndex | null> => {
      try {
        const url = worldIdOverride
          ? `/api/campaign?world=${encodeURIComponent(worldIdOverride)}`
          : '/api/campaign';
        const res = await worldFetch(url, { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Kon campagne niet laden.');
        }
        const resolvedId = data.activeWorldId || data.index?.worldId || null;
        if (resolvedId) {
          setClientWorldId(resolvedId);
          setActiveWorldId(resolvedId);
        }
        setIndex(data.index);
        if (Array.isArray(data.worlds)) {
          setWorlds(data.worlds);
        }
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
    },
    []
  );

  const switchWorld = useCallback(
    async (worldId: string, redirectPath?: string) => {
      try {
        const res = await fetch('/api/worlds/select', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ worldId }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Kon niet wisselen van wereld.');
        }
        setClientWorldId(data.activeWorldId);
        setActiveWorldId(data.activeWorldId);
        setIndex(data.index);
        if (Array.isArray(data.worlds)) {
          setWorlds(data.worlds);
        }
        setError(null);

        if (redirectPath) {
          router.push(redirectPath);
        } else if (pathname.startsWith('/editor/')) {
          router.push('/');
        } else if (pathname.startsWith('/maps/')) {
          router.push('/maps');
        }

        showToast(`Gewisseld naar wereld: ${data.index?.config?.campaign_title || worldId}`, 'info');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Wisselen mislukt.', 'error');
      }
    },
    [pathname, router, showToast]
  );

  useEffect(() => {
    if (pathname === '/login') {
      return;
    }
    let cancelled = false;
    let url = '/api/campaign';
    if (typeof window !== 'undefined') {
      const qsWorld = new URLSearchParams(window.location.search).get('world');
      if (qsWorld) {
        url = `/api/campaign?world=${encodeURIComponent(qsWorld)}`;
      }
    }
    worldFetch(url, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Kon campagne niet laden.');
        if (!cancelled) {
          const resolvedId = data.activeWorldId || data.index?.worldId || null;
          if (resolvedId) {
            setClientWorldId(resolvedId);
            setActiveWorldId(resolvedId);
          }
          setIndex(data.index);
          if (Array.isArray(data.worlds)) {
            setWorlds(data.worlds);
          }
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

  const openCreateWorldModal = useCallback((preset?: CreateWorldPreset) => {
    setCreateWorldPreset(preset ?? null);
    setCreateWorldModalOpen(true);
  }, []);

  const closeCreateWorldModal = useCallback(() => {
    setCreateWorldModalOpen(false);
    setCreateWorldPreset(null);
  }, []);

  return (
    <CampaignContext.Provider
      value={{
        index,
        worlds,
        activeWorldId,
        aiStatus,
        authEnabled,
        loading: pathname === '/login' ? false : loading,
        error,
        refresh,
        switchWorld,
        applyWorldResponse,
        createModalCategory,
        openCreateModal,
        closeCreateModal,
        createWorldModalOpen,
        createWorldPreset,
        openCreateWorldModal,
        closeCreateWorldModal,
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

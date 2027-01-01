'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  Feather,
  Globe,
  HelpCircle,
  LogOut,
  Map as MapIcon,
  Menu,
  Printer,
  ScrollText,
  Search,
  Settings,
  Shield,
  Skull,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { CATEGORY_LABELS } from '@/lib/campaign/paths';
import { useCampaign } from './CampaignProvider';
import { CreateDocModal } from './CreateDocModal';
import { CreateWorldModal } from './CreateWorldModal';
import { QuickRulesDrawer } from './QuickRulesDrawer';
import { WorldSwitcher } from './WorldSwitcher';

interface NavItem {
  label: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
  countKey?: 'rules' | 'sessions' | 'heroes' | 'npcs' | 'creatures' | 'items' | 'maps' | 'worlds';
  matchPrefix?: string;
}

const NAV_GROUPS: Array<{ heading: string; items: NavItem[] }> = [
  {
    heading: 'Studio',
    items: [
      { label: 'Dashboard', href: '/', Icon: Compass },
      { label: 'Werelden', href: '/worlds', Icon: Globe, countKey: 'worlds', matchPrefix: '/worlds' },
      { label: 'Spelregels', href: '/rules', Icon: BookOpen, countKey: 'rules', matchPrefix: '/rules' },
      { label: 'Sessies', href: '/sessions', Icon: Calendar, countKey: 'sessions', matchPrefix: '/sessions' },
    ],
  },
  {
    heading: 'Visuele Kluis',
    items: [
      { label: 'Helden', href: '/vault/heroes', Icon: Shield, countKey: 'heroes', matchPrefix: '/vault/heroes' },
      { label: 'Personages', href: '/vault/npcs', Icon: UserRound, countKey: 'npcs', matchPrefix: '/vault/npcs' },
      { label: 'Monsters', href: '/vault/creatures', Icon: Skull, countKey: 'creatures', matchPrefix: '/vault/creatures' },
      { label: 'Uitrusting', href: '/vault/items', Icon: Sparkles, countKey: 'items', matchPrefix: '/vault/items' },
    ],
  },
  {
    heading: 'Tafelvoorbereiding',
    items: [
      { label: 'Plattegronden', href: '/maps', Icon: MapIcon, countKey: 'maps', matchPrefix: '/maps' },
      { label: 'Verslag-parser', href: '/recap', Icon: ScrollText, matchPrefix: '/recap' },
      { label: 'Printstudio', href: '/print', Icon: Printer, matchPrefix: '/print' },
      { label: 'Instellingen', href: '/settings', Icon: Settings, matchPrefix: '/settings' },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { index, worlds, aiStatus, authEnabled } = useCampaign();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [rulesDrawerOpen, setRulesDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      window.location.assign('/login');
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setRulesDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const getCount = (key?: NavItem['countKey']) => {
    if (!key) return null;
    if (key === 'worlds') return worlds.length;
    if (!index) return null;
    if (key === 'maps') return index.maps.length;
    return index.byCategory[key]?.length ?? 0;
  };

  const quickResults = useMemo(() => {
    if (!index) return [];
    const q = query.trim().toLowerCase();
    const docResults = index.docs
      .filter(
        (d) =>
          !q ||
          d.displayTitle.toLowerCase().includes(q) ||
          d.slug.toLowerCase().includes(q) ||
          CATEGORY_LABELS[d.category].toLowerCase().includes(q)
      )
      .slice(0, 12)
      .map((d) => ({
        key: `${d.category}/${d.slug}`,
        title: d.displayTitle,
        badge: CATEGORY_LABELS[d.category],
        href: `/editor/${d.category}/${d.slug}`,
      }));

    const mapResults = index.maps
      .filter((m) => !q || m.title.toLowerCase().includes(q) || m.slug.toLowerCase().includes(q))
      .map((m) => ({
        key: `map/${m.slug}`,
        title: m.title,
        badge: 'Plattegrond',
        href: `/maps/${m.slug}`,
      }));

    return [...docResults, ...mapResults].slice(0, 14);
  }, [index, query]);

  const isActive = (item: NavItem) => {
    if (item.href === '/') return pathname === '/';
    if (pathname.startsWith(item.matchPrefix || item.href)) return true;
    if (item.countKey && item.countKey !== 'maps' && item.countKey !== 'worlds' && pathname.startsWith(`/editor/${item.countKey}/`)) {
      return true;
    }
    return false;
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-linen border-r border-sand select-none">
      {/* Brand header */}
      <div className={`flex items-center ${collapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-4'} h-16 border-b border-sand/80`}>
        <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-brand text-white shadow-xs">
            <Feather className="w-5 h-5" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 leading-tight">
              <div className="font-display text-sm font-semibold text-ink truncate">
                Hero Kids Studio
              </div>
              <div className="text-[11px] text-ink-muted truncate">
                {index?.config.campaign_title || 'Campagnestudio'}
              </div>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-sand/60"
            aria-label="Sluit navigatie"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-sand/60 hover:text-ink"
              aria-label="Zijbalk inklappen"
              title="Zijbalk inklappen"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )
        )}
      </div>

      {collapsed && !isMobile && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-sand/60 hover:text-ink"
            aria-label="Zijbalk uitklappen"
            title="Zijbalk uitklappen"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* World Switcher */}
      <div className={`px-3 pt-3 ${collapsed && !isMobile ? 'flex justify-center' : ''}`}>
        <WorldSwitcher
          collapsed={collapsed && !isMobile}
          onNavigate={() => setMobileOpen(false)}
        />
      </div>

      {/* Quick Search & Rules Drawer triggers */}
      <div className={`px-3 pt-2 space-y-1.5 ${collapsed && !isMobile ? 'flex flex-col items-center' : ''}`}>
        <button
          type="button"
          onClick={() => {
            setQuery('');
            setSearchOpen(true);
            setMobileOpen(false);
          }}
          className={`flex items-center gap-2 rounded-xl border border-sand bg-cream/80 text-ink-muted hover:border-sand-strong hover:text-ink transition-colors ${
            collapsed && !isMobile ? 'p-2 justify-center' : 'w-full px-3 py-1.5 text-xs'
          }`}
          title="Snel zoeken (Ctrl/Cmd + K)"
        >
          <Search className="w-3.5 h-3.5 shrink-0" />
          {(!collapsed || isMobile) && (
            <>
              <span className="flex-1 text-left">Spring naar bestand...</span>
              <kbd className="rounded border border-sand bg-parchment px-1.5 py-0.5 text-[10px] font-mono text-ink-soft">
                ⌘K
              </kbd>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setRulesDrawerOpen(true);
            setMobileOpen(false);
          }}
          className={`flex items-center gap-2 rounded-xl border border-emerald-brand/30 bg-emerald-soft/60 text-emerald-brand hover:bg-emerald-soft transition-colors font-semibold ${
            collapsed && !isMobile ? 'p-2 justify-center' : 'w-full px-3 py-1.5 text-xs'
          }`}
          title="Open Spelregels Spiekbrief"
        >
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          {(!collapsed || isMobile) && <span>Spiekbrief &amp; Woordenlijst</span>}
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading} className="space-y-0.5">
            {(!collapsed || isMobile) && (
              <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                {group.heading}
              </div>
            )}
            {group.items.map((item) => {
              const active = isActive(item);
              const count = getCount(item.countKey);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors ${
                    collapsed && !isMobile ? 'justify-center' : ''
                  } ${
                    active
                      ? 'bg-cream text-amber-deep shadow-xs border border-sand'
                      : 'text-ink-muted hover:bg-sand/45 hover:text-ink border border-transparent'
                  }`}
                >
                  <item.Icon className={`w-4 h-4 shrink-0 ${active ? 'text-amber-brand' : ''}`} />
                  {(!collapsed || isMobile) && (
                    <>
                      <span className="flex-1 truncate">{item.label}</span>
                      {count !== null && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                            active ? 'bg-amber-soft text-amber-deep' : 'bg-sand/60 text-ink-muted'
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* AI Provider Status Footer */}
      <div className="p-3 border-t border-sand/80 space-y-1">
        <Link
          href="/settings"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs transition-colors hover:bg-sand/45 ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
          title="AI-provider instellingen"
        >
          <span
            className={`h-2 w-2 rounded-full shrink-0 ${
              aiStatus?.textConfigured ? 'bg-emerald-brand' : 'bg-amber-brand/70'
            }`}
          />
          {(!collapsed || isMobile) && (
            <div className="min-w-0 leading-tight">
              <div className="font-semibold text-ink truncate">
                {aiStatus?.textConfigured
                  ? `${aiStatus.provider === 'openai' ? 'OpenAI' : 'Gemini'} gereed`
                  : 'Lokale modus (geen AI-sleutel)'}
              </div>
              <div className="text-[10px] text-ink-muted truncate">
                {aiStatus?.textConfigured ? aiStatus.textModel : 'Stel sleutel in via .env.local'}
              </div>
            </div>
          )}
        </Link>
        {authEnabled && (
          <button
            type="button"
            onClick={handleLogout}
            className={`w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:bg-sand/45 hover:text-ink transition-colors ${
              collapsed && !isMobile ? 'justify-center' : ''
            }`}
            title="Uitloggen"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {(!collapsed || isMobile) && <span>Uitloggen</span>}
          </button>
        )}
      </div>
    </div>
  );

  if (pathname === '/login') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex print-reset">
      {/* Desktop Sidebar */}
      <aside
        className={`no-print print:hidden hidden md:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Header */}
      <div className="no-print print:hidden md:hidden fixed top-0 inset-x-0 z-30 h-14 bg-linen/95 backdrop-blur border-b border-sand flex items-center justify-between px-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-ink hover:bg-sand/50 shrink-0"
            aria-label="Open navigatie"
          >
            <Menu className="w-5 h-5" />
          </button>
          <WorldSwitcher compact />
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setRulesDrawerOpen(true)}
            className="rounded-lg p-2 text-emerald-brand hover:bg-emerald-soft"
            aria-label="Open Spelregels Spiekbrief"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSearchOpen(true);
            }}
            className="rounded-lg p-2 text-ink hover:bg-sand/50"
            aria-label="Snel zoeken"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print print:hidden md:hidden fixed inset-0 z-50 flex">
          <div className="w-64 h-full shadow-2xl">{sidebarContent(true)}</div>
          <div className="flex-1 bg-ink/40" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 pt-14 md:pt-0 print-reset">
        {children}
      </main>

      {/* Create Document Modal */}
      <CreateDocModal />

      {/* Create World Modal */}
      <CreateWorldModal />

      {/* Global Quick Rules Drawer */}
      <QuickRulesDrawer
        open={rulesDrawerOpen}
        onClose={() => setRulesDrawerOpen(false)}
      />

      {/* Cmd/Ctrl+K Quick Jump Modal */}
      {searchOpen && (
        <div
          className="no-print print:hidden fixed inset-0 z-[80] flex items-start justify-center pt-[12vh] bg-ink/40 backdrop-blur-[2px] p-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-sand bg-cream shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-sand">
              <Search className="w-4 h-4 text-ink-muted" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Spring naar held, monster, personage, sessie, regel of kaart..."
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-soft focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded px-1.5 py-0.5 text-[11px] font-mono bg-linen text-ink-muted"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {quickResults.length === 0 ? (
                <p className="text-sm text-ink-muted text-center py-8">Geen passende bestanden gevonden.</p>
              ) : (
                quickResults.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(item.href);
                    }}
                    className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-linen transition-colors"
                  >
                    <span className="font-medium text-ink truncate">{item.title}</span>
                    <span className="rounded-full bg-sand/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-muted ml-2">
                      {item.badge}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

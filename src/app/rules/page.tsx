'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BookOpen, Plus, Sparkles, ArrowRight } from 'lucide-react';
import { useCampaign } from '@/components/CampaignProvider';

export default function RulesPage() {
  const { index, loading, openCreateModal } = useCampaign();
  const [filter, setFilter] = useState<'all' | 'core' | 'house-rule'>('all');

  const rules = (index?.byCategory.rules ?? []).filter((r) =>
    filter === 'all' ? true : r.frontmatter.category === filter
  );

  return (
    <div className="max-w-5xl mx-auto px-5 md:px-8 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-brand">
            AI Knowledge Base · ./campaign/rules/
          </div>
          <h1 className="font-display text-3xl font-semibold text-ink">Rules &amp; House Rules</h1>
          <p className="text-sm text-ink-muted mt-1">
            House rules are automatically injected into AI generation prompts so new monsters and
            magic items match your exact table tweaks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreateModal('rules')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-brand px-4 py-2 text-sm font-semibold text-white hover:bg-amber-deep shrink-0"
        >
          <Plus className="w-4 h-4" /> New Rule
        </button>
      </div>

      <div className="flex items-center gap-2">
        {[
          { key: 'all', label: 'All Rules' },
          { key: 'core', label: 'Core Rules' },
          { key: 'house-rule', label: 'House Rules' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key as 'all' | 'core' | 'house-rule')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
              filter === tab.key
                ? 'bg-cream border-amber-brand/40 text-amber-deep shadow-xs'
                : 'bg-linen/60 border-sand text-ink-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && !index ? (
        <div className="h-32 rounded-2xl bg-linen animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rules.map((rule) => {
            const isHouse = rule.frontmatter.category === 'house-rule';
            const tags = Array.isArray(rule.frontmatter.tags) ? rule.frontmatter.tags : [];
            return (
              <Link
                key={rule.slug}
                href={`/editor/rules/${rule.slug}`}
                className="group rounded-2xl border border-sand bg-cream p-5 hover:border-amber-brand/45 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        isHouse
                          ? 'bg-amber-soft text-amber-deep'
                          : 'bg-emerald-soft text-emerald-brand'
                      }`}
                    >
                      {isHouse ? <Sparkles className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />}
                      {isHouse ? 'House Rule · AI Context' : 'Core Reference'}
                    </span>
                    <span className="text-[11px] font-mono text-ink-soft">{rule.slug}.md</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-ink group-hover:text-amber-deep">
                    {rule.displayTitle}
                  </h2>
                  <p className="text-xs text-ink-muted line-clamp-3 leading-relaxed">
                    {rule.content.replace(/[#>*_`]/g, '').trim().slice(0, 180)}...
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-sand/60">
                  <div className="flex flex-wrap gap-1.5">
                    {tags.slice(0, 3).map((tag) => (
                      <span
                        key={String(tag)}
                        className="rounded-md bg-linen px-2 py-0.5 text-[10px] font-medium text-ink-muted"
                      >
                        #{String(tag)}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-deep">
                    Edit <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

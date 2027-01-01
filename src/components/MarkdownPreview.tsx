'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  BookOpen,
  Calendar,
  Map as MapIcon,
  Shield,
  Skull,
  Sparkles,
  UserRound,
  AlertCircle,
} from 'lucide-react';
import {
  resolveWikiLink,
  transformWikiLinksForMarkdown,
  WIKILINK_PREFIX,
} from '@/lib/campaign/wikilinks';
import { useCampaign } from './CampaignProvider';

interface MarkdownPreviewProps {
  markdown: string;
  compact?: boolean;
  className?: string;
}

function getCategoryBadgeStyle(category: string) {
  switch (category) {
    case 'heroes':
      return { cls: 'bg-indigo-soft text-indigo-brand border-indigo-brand/25', Icon: Shield };
    case 'npcs':
      return { cls: 'bg-emerald-soft text-emerald-brand border-emerald-brand/25', Icon: UserRound };
    case 'creatures':
      return { cls: 'bg-crimson-soft text-crimson-brand border-crimson-brand/25', Icon: Skull };
    case 'items':
      return { cls: 'bg-amber-soft text-amber-deep border-amber-brand/25', Icon: Sparkles };
    case 'sessions':
      return { cls: 'bg-[#ece6dc] text-[#463a2a] border-[#cdbfa9]', Icon: Calendar };
    case 'rules':
      return { cls: 'bg-[#e8ece7] text-[#2f4b3e] border-[#c2cfc6]', Icon: BookOpen };
    case 'maps':
      return { cls: 'bg-[#e3edf2] text-[#25526b] border-[#b7cedb]', Icon: MapIcon };
    default:
      return { cls: 'bg-linen text-ink-muted border-sand', Icon: BookOpen };
  }
}

export function MarkdownPreview({ markdown, compact = false, className = '' }: MarkdownPreviewProps) {
  const { index } = useCampaign();

  const processed = useMemo(() => transformWikiLinksForMarkdown(markdown || ''), [markdown]);

  return (
    <div className={`storybook-prose ${compact ? 'text-[0.82rem] leading-snug' : ''} ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a({ href, children }) {
            if (href && href.startsWith(WIKILINK_PREFIX)) {
              const rawTarget = decodeURIComponent(href.slice(WIKILINK_PREFIX.length));
              const resolved = index
                ? resolveWikiLink(rawTarget, index.docs, index.maps)
                : null;

              if (resolved) {
                const { cls, Icon } = getCategoryBadgeStyle(
                  resolved.kind === 'map' ? 'maps' : resolved.category
                );
                return (
                  <Link
                    href={resolved.href}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md border text-[0.84em] font-semibold no-underline align-baseline transition-transform hover:-translate-y-px hover:shadow-xs ${cls}`}
                    title={`Open ${resolved.title}`}
                  >
                    <Icon className="w-3 h-3 shrink-0 opacity-80" />
                    <span>{children}</span>
                  </Link>
                );
              }

              return (
                <span
                  className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md border border-dashed border-amber-brand/50 bg-amber-soft/50 text-amber-deep text-[0.84em] font-medium"
                  title={`Nog niet bestaande link: [[${rawTarget}]]`}
                >
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{children}</span>
                </span>
              );
            }

            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-deep underline decoration-amber-brand/40 hover:decoration-amber-brand"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
}

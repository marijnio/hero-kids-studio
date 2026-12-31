import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AiNotConfiguredError, AiProviderError, extractJsonFromText, generateText } from '@/lib/ai';
import { buildRecapContext } from '@/lib/ai-context';
import { getCampaignIndex } from '@/lib/campaign/store';
import { slugify } from '@/lib/campaign/paths';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const RecapRequestSchema = z.object({
  notes: z.string().min(10, 'Paste at least a short sentence of session notes.'),
  targetSessionSlug: z.string().optional(),
  sessionTitle: z.string().optional(),
});

const RecapProposalSchema = z.object({
  summary: z.string().default(''),
  proposals: z
    .array(
      z.object({
        id: z.string(),
        actionType: z.enum(['create_entity', 'append_to_doc', 'save_session_summary']),
        category: z.enum(['rules', 'sessions', 'heroes', 'npcs', 'creatures', 'items']),
        slug: z.string(),
        title: z.string(),
        reason: z.string().default(''),
        frontmatter: z.record(z.string(), z.unknown()).optional(),
        markdown: z.string(),
      })
    )
    .default([]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RecapRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please paste your session notes first.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const index = await getCampaignIndex();
    const ctx = buildRecapContext(index);
    const nextSessionNum =
      index.byCategory.sessions.reduce(
        (max, s) => Math.max(max, Number(s.frontmatter.session_number ?? 0)),
        0
      ) + 1;

    const systemPrompt = [
      'You are an organized Hero Kids campaign archivist.',
      'Parse the DM’s messy post-session brain dump into a structured checklist of proposed file updates.',
      'NEVER assume files are auto-saved; these are proposals for DM review.',
      'Match existing entity slugs exactly when proposing "append_to_doc".',
      'Obey house rules when inventing stats for any newly encountered creature or item.',
      'Return STRICT JSON matching:',
      `{
  "summary": "1-2 sentence overview",
  "proposals": [
    {
      "id": "prop-1",
      "actionType": "create_entity" | "append_to_doc" | "save_session_summary",
      "category": "sessions" | "npcs" | "creatures" | "items" | "heroes" | "rules",
      "slug": "kebab-case-slug",
      "title": "Human Title",
      "reason": "Why this update is proposed",
      "frontmatter": { "...optional YAML frontmatter for create/save..." },
      "markdown": "Markdown body to create or append (include [[wiki-links]])"
    }
  ]
}`,
    ].join('\n');

    const userPrompt = [
      ctx.contextText,
      parsed.data.targetSessionSlug
        ? `# Target Session to Update\nslug: "${parsed.data.targetSessionSlug}"`
        : `# Suggested New Session Number\n${nextSessionNum} (title suggestion: "${
            parsed.data.sessionTitle || `Session ${nextSessionNum} Recap`
          }")`,
      `# Raw Post-Session Notes\n${parsed.data.notes}`,
    ].join('\n\n');

    const raw = await generateText({ systemPrompt, userPrompt, expectJson: true });
    const data = RecapProposalSchema.parse(extractJsonFromText(raw));
    const proposals = data.proposals.map((p, idx) => ({
      ...p,
      id: p.id || `proposal-${idx + 1}`,
      slug: slugify(p.slug || p.title),
    }));

    return NextResponse.json({
      summary: data.summary,
      proposals,
      contextSources: ctx.sources,
    });
  } catch (err) {
    if (err instanceof AiNotConfiguredError) {
      return NextResponse.json({ code: err.code, error: err.message }, { status: 503 });
    }
    if (err instanceof AiProviderError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status && err.status >= 400 && err.status < 600 ? err.status : 502 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Recap parsing failed.' },
      { status: 500 }
    );
  }
}

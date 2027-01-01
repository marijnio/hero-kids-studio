import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AiNotConfiguredError, AiProviderError, extractJsonFromText, generateText } from '@/lib/ai';
import { buildRecapContext } from '@/lib/ai-context';
import { getCampaignIndex } from '@/lib/campaign/store';
import { slugify } from '@/lib/campaign/paths';
import { resolveRequestWorldId } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const RecapRequestSchema = z.object({
  notes: z.string().min(10, 'Plak minstens een korte zin met sessienotities.'),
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
        { error: 'Plak eerst je sessienotities.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const worldId = await resolveRequestWorldId(request);
    const index = await getCampaignIndex(worldId);
    const ctx = buildRecapContext(index);
    const nextSessionNum =
      index.byCategory.sessions.reduce(
        (max, s) => Math.max(max, Number(s.frontmatter.session_number ?? 0)),
        0
      ) + 1;

    const systemPrompt = [
      'Je bent een nauwkeurige Nederlandse Hero Kids campagne-archivaris.',
      'Zet de rommelige sessienotities van de Spelleider om in een gestructureerde lijst van VOORGESTELDE bestandswijzigingen.',
      'Gebruik bij "append_to_doc" exact de bestaande slug uit de context.',
      'Volg bij nieuwe monsters of voorwerpen altijd de officiële Hero Kids regels en huisregels.',
      'Schrijf alles in het Nederlands en geef STRIKT geldige JSON terug:',
      `{
  "summary": "Korte samenvatting in 1–2 zinnen",
  "proposals": [
    {
      "id": "prop-1",
      "actionType": "create_entity" | "append_to_doc" | "save_session_summary",
      "category": "sessions" | "npcs" | "creatures" | "items" | "heroes" | "rules",
      "slug": "kebab-case-slug",
      "title": "Leesbare titel",
      "reason": "Waarom dit voorstel handig is",
      "frontmatter": { "...optionele YAML frontmatter..." },
      "markdown": "Nederlandse Markdown inhoud (met [[wiki-links]])"
    }
  ]
}`,
    ].join('\n');

    const userPrompt = [
      ctx.contextText,
      parsed.data.targetSessionSlug
        ? `# Doelsessie om aan te vullen\nslug: "${parsed.data.targetSessionSlug}"`
        : `# Voorgesteld nieuw sessienummer\n${nextSessionNum} (titelsuggestie: "${
            parsed.data.sessionTitle || `Sessie ${nextSessionNum} Verslag`
          }")`,
      `# Ruwe sessienotities\n${parsed.data.notes}`,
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
      { error: err instanceof Error ? err.message : 'Verwerken van verslag mislukt.' },
      { status: 500 }
    );
  }
}

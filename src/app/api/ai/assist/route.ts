import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AiNotConfiguredError, AiProviderError, extractJsonFromText, generateText } from '@/lib/ai';
import { buildRulesetContext, buildStoryContext } from '@/lib/ai-context';
import { getCampaignIndex } from '@/lib/campaign/store';
import { isValidCategory, slugify } from '@/lib/campaign/paths';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const AssistRequestSchema = z.object({
  action: z.enum([
    'expand_lore',
    'brainstorm_session',
    'generate_creature',
    'generate_item',
    'custom',
  ]),
  category: z.string().optional(),
  slug: z.string().optional(),
  title: z.string().optional(),
  currentMarkdown: z.string().optional(),
  userPrompt: z.string().optional(),
});

const GeneratedEntitySchema = z.object({
  suggestedSlug: z.string().optional(),
  frontmatter: z.record(z.string(), z.unknown()),
  markdownBody: z.string(),
  designNotes: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = AssistRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid AI assist payload.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const index = await getCampaignIndex();
    const { action, title, currentMarkdown, userPrompt, category } = parsed.data;

    if (action === 'generate_creature' || action === 'generate_item') {
      const ctx = buildRulesetContext(index);
      const isCreature = action === 'generate_creature';
      const systemPrompt = [
        'You are a creative Dungeon Master assistant for the kid-friendly tabletop RPG Hero Kids.',
        'ALWAYS obey the DM house rules and core rules provided below.',
        'Return STRICT JSON matching this exact structure:',
        isCreature
          ? '{"suggestedSlug":"kebab-case","frontmatter":{"name":"...","type":"creature","melee":2,"ranged":0,"magic":0,"armor":1,"health":2,"special_move":"...","has_3d_mini":false,"tags":["monster"]},"markdownBody":"# Name\\n\\n## Visual Description\\n...\\n## Tactics\\n...\\n## Non-Combat Solution\\n...","designNotes":"1 sentence explaining how it obeys house rules."}'
          : '{"suggestedSlug":"kebab-case","frontmatter":{"name":"...","type":"item","effect":"...","uses":"1 use","tags":["treasure"]},"markdownBody":"# Name\\n\\n## Description\\n...\\n## Fun Tabletop Uses\\n...","designNotes":"1 sentence explaining how it obeys house rules."}',
        'Keep language playful, vivid, and safe for kids ages 6–12.',
      ].join('\n');

      const promptParts = [
        ctx.contextText,
        userPrompt
          ? `\n# DM Request\n${userPrompt}`
          : `\n# DM Request\nInvent a fresh, balanced ${
              isCreature ? 'Hero Kids creature' : 'Hero Kids magic item'
            } that fits "${index.config.campaign_title}".`,
        title ? `Related document: ${title}` : '',
      ];

      const raw = await generateText({
        systemPrompt,
        userPrompt: promptParts.filter(Boolean).join('\n\n'),
        expectJson: true,
      });

      const validated = GeneratedEntitySchema.parse(extractJsonFromText(raw));
      const targetCategory = isCreature ? 'creatures' : 'items';
      const entityName = String(validated.frontmatter.name || title || 'New Creation');

      return NextResponse.json({
        action,
        resultType: 'entity',
        contextSources: ctx.sources,
        targetCategory,
        suggestedSlug: slugify(validated.suggestedSlug || entityName),
        frontmatter: validated.frontmatter,
        markdown: validated.markdownBody,
        designNotes: validated.designNotes ?? '',
      });
    }

    if (action === 'brainstorm_session') {
      const ctx = buildStoryContext(index);
      const systemPrompt = [
        'You are a whimsical Hero Kids Dungeon Master story architect.',
        'Using the campaign context (recent sessions, heroes, NPCs), propose 3 distinct next session directions:',
        '1. Combat (fun, kinetic, kid-safe action)',
        '2. Puzzle / Mystery (clever clues, riddles, exploration)',
        '3. Silly / Social (comedy, trades, quirky woodland friends)',
        'Include [[wiki-links]] using the exact slugs listed in context where appropriate.',
        'Output clean Markdown with H2 headings for each direction.',
      ].join('\n');

      const user = [
        ctx.contextText,
        currentMarkdown ? `# Current Draft\n${currentMarkdown.slice(0, 1500)}` : '',
        userPrompt ? `# DM Guidance\n${userPrompt}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const markdown = await generateText({ systemPrompt, userPrompt: user });
      return NextResponse.json({
        action,
        resultType: 'markdown',
        contextSources: ctx.sources,
        markdown,
      });
    }

    // expand_lore or custom
    const ctx =
      category && isValidCategory(category) && (category === 'creatures' || category === 'items')
        ? buildRulesetContext(index)
        : buildStoryContext(index);

    const systemPrompt =
      action === 'expand_lore'
        ? [
            'You are a Hero Kids campaign lore writer.',
            'Expand the provided entry with vivid sensory details, 2–3 fun roleplay hooks, and a playful table secret.',
            'Use [[slug]] wiki-links to reference existing campaign entries when relevant.',
            'Return ONLY the new Markdown section to append (do not repeat the existing frontmatter or whole document).',
          ].join('\n')
        : [
            'You are a helpful Hero Kids DM co-pilot. Respect the campaign context and house rules.',
            'Use [[slug]] wiki-links when referencing existing campaign files.',
            'Return clean Markdown ready to append or adapt.',
          ].join('\n');

    const user = [
      ctx.contextText,
      title ? `# Current Entry Title\n${title} (${category || 'note'})` : '',
      currentMarkdown ? `# Current Body\n${currentMarkdown.slice(0, 2000)}` : '',
      userPrompt ? `# DM Prompt\n${userPrompt}` : 'Expand lore and add 3 playful roleplay hooks.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const markdown = await generateText({ systemPrompt, userPrompt: user });
    return NextResponse.json({
      action,
      resultType: 'markdown',
      contextSources: ctx.sources,
      markdown,
    });
  } catch (err) {
    if (err instanceof AiNotConfiguredError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 503 }
      );
    }
    if (err instanceof AiProviderError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status && err.status >= 400 && err.status < 600 ? err.status : 502 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'AI assist failed.' },
      { status: 500 }
    );
  }
}

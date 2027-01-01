import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AiNotConfiguredError, AiProviderError, extractJsonFromText, generateText } from '@/lib/ai';
import { buildRulesetContext, buildStoryContext } from '@/lib/ai-context';
import { getCampaignIndex } from '@/lib/campaign/store';
import { isValidCategory, slugify } from '@/lib/campaign/paths';
import { resolveRequestWorldId } from '@/lib/campaign/worlds';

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
        { error: 'Ongeldige AI-aanvraag.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const worldId = await resolveRequestWorldId(request);
    const index = await getCampaignIndex(worldId);
    const { action, title, currentMarkdown, userPrompt, category } = parsed.data;

    if (action === 'generate_creature' || action === 'generate_item') {
      const ctx = buildRulesetContext(index);
      const isCreature = action === 'generate_creature';
      const systemPrompt = [
        'Je bent een creatieve Spelleider-assistent voor het Nederlandse rollenspel Hero Kids.',
        'Schrijf ALLES in natuurlijk, speels Nederlands (geschikt voor kinderen van 4–10 jaar).',
        'Volg ALTIJD de officiële Hero Kids kernregels én de huisregels hieronder.',
        'Geef STRIKT geldige JSON terug in dit formaat:',
        isCreature
          ? '{"suggestedSlug":"kebab-case","frontmatter":{"name":"...","type":"creature","melee":2,"ranged":0,"magic":0,"armor":1,"health":2,"normal_attack":"...","special_move":"...","bonus_ability":"...","skills":[],"inventory":[],"special_traits":[],"has_3d_mini":false,"tags":["monster"]},"markdownBody":"# Naam\\n\\n## Uiterlijk\\n...\\n## Tactieken\\n...\\n## Niet-Gewelddadige Oplossing\\n...","designNotes":"1 zin waarom dit past bij de Hero Kids regels en huisregels."}'
          : '{"suggestedSlug":"kebab-case","frontmatter":{"name":"...","type":"item","item_kind":"voorwerp","effect":"...","uses":"1 gebruik","tags":["schat"]},"markdownBody":"# Naam\\n\\n## Beschrijving\\n...\\n## Slim Gebruik\\n...","designNotes":"1 zin waarom dit past bij de Hero Kids regels en huisregels."}',
      ].join('\n');

      const promptParts = [
        ctx.contextText,
        userPrompt
          ? `\n# Verzoek van de Spelleider\n${userPrompt}`
          : `\n# Verzoek van de Spelleider\nVerzin een origineel, gebalanceerd ${
              isCreature ? 'Hero Kids-monster' : 'Hero Kids-voorwerp of uitrusting'
            } voor "${index.config.campaign_title}".`,
        title ? `Gerelateerd bestand: ${title}` : '',
      ];

      const raw = await generateText({
        systemPrompt,
        userPrompt: promptParts.filter(Boolean).join('\n\n'),
        expectJson: true,
      });

      const validated = GeneratedEntitySchema.parse(extractJsonFromText(raw));
      const targetCategory = isCreature ? 'creatures' : 'items';
      const entityName = String(validated.frontmatter.name || title || 'Nieuwe Creatie');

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
        'Je bent een fantasierijke Nederlandse Hero Kids verhaalschrijver.',
        'Gebruik de campagnecontext (recente sessies, actieve helden, personages) en stel 3 verschillende richtingen voor de volgende sessie voor:',
        '1. Gevecht / Actie (spannend maar kindvriendelijk)',
        '2. Puzzel / Mysterie (slimme aanwijzingen en bekwaamheidstoetsen met drempel 4/5/6)',
        '3. Grappig / Sociaal (humor, ruilhandel, gekke personages)',
        'Gebruik [[slug]] wiki-links naar bestaande bestanden waar passend.',
        'Geef schone Nederlandse Markdown terug met H2-koppen.',
      ].join('\n');

      const user = [
        ctx.contextText,
        currentMarkdown ? `# Huidige concepttekst\n${currentMarkdown.slice(0, 1500)}` : '',
        userPrompt ? `# Aanwijzing van de Spelleider\n${userPrompt}` : '',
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

    const ctx =
      category && isValidCategory(category) && (category === 'creatures' || category === 'items')
        ? buildRulesetContext(index)
        : buildStoryContext(index);

    const systemPrompt =
      action === 'expand_lore'
        ? [
            'Je bent een Nederlandse Hero Kids schrijver.',
            'Breid het onderwerp uit met levendige details, 2–3 leuke rollenspel-haakjes en een speels geheim.',
            'Gebruik [[slug]] wiki-links naar bestaande bestanden.',
            'Geef ALLEEN het nieuwe Markdown-gedeelte terug om onderaan toe te voegen.',
          ].join('\n')
        : [
            'Je bent een behulpzame Nederlandse Hero Kids Spelleider-assistent. Respecteer de officiële regels en huisregels.',
            'Gebruik [[slug]] wiki-links naar bestaande bestanden waar handig.',
            'Geef schone Nederlandse Markdown terug.',
          ].join('\n');

    const user = [
      ctx.contextText,
      title ? `# Huidig bestand\n${title} (${category || 'notitie'})` : '',
      currentMarkdown ? `# Huidige inhoud\n${currentMarkdown.slice(0, 2000)}` : '',
      userPrompt ? `# Vraag\n${userPrompt}` : 'Breid de lore uit met 3 leuke rollenspel-haakjes.',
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
      return NextResponse.json({ code: err.code, error: err.message }, { status: 503 });
    }
    if (err instanceof AiProviderError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status && err.status >= 400 && err.status < 600 ? err.status : 502 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'AI-hulp mislukt.' },
      { status: 500 }
    );
  }
}

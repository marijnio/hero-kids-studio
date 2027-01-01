import type { AiStatus } from './campaign/types';

export class AiNotConfiguredError extends Error {
  readonly code = 'AI_NOT_CONFIGURED';
  constructor(
    message = 'Geen AI-sleutel ingesteld. Voeg OPENAI_API_KEY of GEMINI_API_KEY toe aan .env.local en herstart de server.'
  ) {
    super(message);
    this.name = 'AiNotConfiguredError';
  }
}

export class AiProviderError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'AiProviderError';
    this.status = status;
  }
}

function getSelectedProvider(): 'openai' | 'gemini' | null {
  const pref = (process.env.AI_PROVIDER || 'auto').toLowerCase().trim();
  const hasOpenAi = Boolean(process.env.OPENAI_API_KEY?.trim());
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());

  if (pref === 'openai') return hasOpenAi ? 'openai' : null;
  if (pref === 'gemini') return hasGemini ? 'gemini' : null;
  if (hasOpenAi) return 'openai';
  if (hasGemini) return 'gemini';
  return null;
}

export function getAiStatus(): AiStatus {
  const provider = getSelectedProvider();
  if (provider === 'openai') {
    return {
      provider: 'openai',
      textConfigured: true,
      imageConfigured: true,
      textModel: process.env.OPENAI_TEXT_MODEL?.trim() || 'gpt-4o-mini',
      imageModel: process.env.OPENAI_IMAGE_MODEL?.trim() || 'gpt-image-1',
    };
  }
  if (provider === 'gemini') {
    return {
      provider: 'gemini',
      textConfigured: true,
      imageConfigured: true,
      textModel: process.env.GEMINI_TEXT_MODEL?.trim() || 'gemini-2.5-flash',
      imageModel: process.env.GEMINI_IMAGE_MODEL?.trim() || 'gemini-nano-banana-3',
    };
  }
  return {
    provider: null,
    textConfigured: false,
    imageConfigured: false,
    textModel: null,
    imageModel: null,
  };
}

export function extractJsonFromText(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    }
    throw new AiProviderError('Het AI-antwoord bevatte geen geldige JSON.');
  }
}

export async function generateText(params: {
  systemPrompt: string;
  userPrompt: string;
  expectJson?: boolean;
}): Promise<string> {
  const status = getAiStatus();
  if (!status.provider || !status.textModel) {
    throw new AiNotConfiguredError();
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);

  try {
    if (status.provider === 'openai') {
      const apiKey = process.env.OPENAI_API_KEY!.trim();
      const body: Record<string, unknown> = {
        model: status.textModel,
        messages: [
          { role: 'system', content: params.systemPrompt },
          { role: 'user', content: params.userPrompt },
        ],
        temperature: 0.7,
      };
      if (params.expectJson) {
        body.response_format = { type: 'json_object' };
      }

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new AiProviderError(`OpenAI-aanvraag mislukt (${res.status}): ${errText.slice(0, 240)}`, res.status);
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        throw new AiProviderError('OpenAI gaf een leeg antwoord terug.');
      }
      return content;
    }

    const apiKey = process.env.GEMINI_API_KEY!.trim();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      status.textModel
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body: Record<string, unknown> = {
      systemInstruction: {
        parts: [{ text: params.systemPrompt }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: params.userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        ...(params.expectJson ? { responseMimeType: 'application/json' } : {}),
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new AiProviderError(`Gemini-aanvraag mislukt (${res.status}): ${errText.slice(0, 240)}`, res.status);
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const content = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('');
    if (!content) {
      throw new AiProviderError('Gemini gaf een leeg antwoord terug.');
    }
    return content;
  } catch (err) {
    if (err instanceof AiNotConfiguredError || err instanceof AiProviderError) {
      throw err;
    }
    throw new AiProviderError(
      err instanceof Error ? err.message : 'Onverwachte fout bij de AI-provider.'
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateImage(params: {
  prompt: string;
  size?: 'square' | 'landscape' | 'portrait';
  aspectRatio?: '1:1' | '4:3' | '3:4' | '3:2' | '2:3' | '16:9' | '9:16';
}): Promise<Buffer> {
  const status = getAiStatus();
  if (!status.provider || !status.imageModel) {
    throw new AiNotConfiguredError(
      'Geen API-sleutel voor afbeeldingen ingesteld. Voeg OPENAI_API_KEY of GEMINI_API_KEY toe aan .env.local om automatisch illustraties te genereren, of kopieer de samengestelde prompt hieronder.'
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90_000);

  try {
    if (status.provider === 'openai') {
      const apiKey = process.env.OPENAI_API_KEY!.trim();
      const model = status.imageModel;
      const isDalle = model.toLowerCase().startsWith('dall-e');
      const size =
        params.size === 'landscape'
          ? isDalle
            ? '1792x1024'
            : '1536x1024'
          : params.size === 'portrait'
            ? isDalle
              ? '1024x1792'
              : '1024x1536'
            : '1024x1024';

      const body: Record<string, unknown> = {
        model,
        prompt: params.prompt,
        n: 1,
        size,
        ...(isDalle ? { response_format: 'b64_json' } : {}),
      };

      const res = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new AiProviderError(
          `OpenAI beeldgeneratie mislukt (${res.status}): ${errText.slice(0, 240)}`,
          res.status
        );
      }
      const data = (await res.json()) as {
        data?: Array<{ b64_json?: string; url?: string }>;
      };
      const item = data.data?.[0];
      if (item?.b64_json) {
        return Buffer.from(item.b64_json, 'base64');
      }
      if (item?.url) {
        const imgRes = await fetch(item.url);
        if (!imgRes.ok) {
          throw new AiProviderError(`Kon gegenereerde afbeelding niet downloaden (${imgRes.status}).`);
        }
        return Buffer.from(await imgRes.arrayBuffer());
      }
      throw new AiProviderError('OpenAI gaf geen afbeelding terug.');
    }

    const apiKey = process.env.GEMINI_API_KEY!.trim();
    const model = status.imageModel;
    const aspectRatio =
      params.aspectRatio ??
      (params.size === 'landscape'
        ? '4:3'
        : params.size === 'portrait'
          ? '3:4'
          : '1:1');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: params.prompt }],
          },
        ],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: {
            aspectRatio,
          },
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new AiProviderError(
        `Gemini beeldgeneratie mislukt (${res.status}): ${errText.slice(0, 240)}`,
        res.status
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            text?: string;
            thought?: boolean;
            inlineData?: { mimeType?: string; data?: string };
          }>;
        };
      }>;
    };
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const imagePart =
      parts.find((p) => !p.thought && p.inlineData?.data) ??
      parts.find((p) => p.inlineData?.data);
    const b64 = imagePart?.inlineData?.data;
    if (!b64) {
      throw new AiProviderError('Gemini gaf geen afbeeldingsdata terug.');
    }
    return Buffer.from(b64, 'base64');
  } catch (err) {
    if (err instanceof AiNotConfiguredError || err instanceof AiProviderError) {
      throw err;
    }
    throw new AiProviderError(
      err instanceof Error ? err.message : 'Onverwachte fout bij beeldgeneratie.'
    );
  } finally {
    clearTimeout(timeout);
  }
}

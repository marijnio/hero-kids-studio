import type { AiStatus } from './campaign/types';

export class AiNotConfiguredError extends Error {
  readonly code = 'AI_NOT_CONFIGURED';
  constructor(
    message = 'No AI API key configured. Add OPENAI_API_KEY or GEMINI_API_KEY to .env.local and restart the server.'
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
      imageModel: process.env.GEMINI_IMAGE_MODEL?.trim() || 'imagen-3.0-generate-002',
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
  // Strip optional markdown code fence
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
    throw new AiProviderError('The AI response did not contain valid JSON.');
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
        throw new AiProviderError(`OpenAI request failed (${res.status}): ${errText.slice(0, 240)}`, res.status);
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        throw new AiProviderError('OpenAI returned an empty response.');
      }
      return content;
    }

    // Gemini provider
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
      throw new AiProviderError(`Gemini request failed (${res.status}): ${errText.slice(0, 240)}`, res.status);
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const content = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('');
    if (!content) {
      throw new AiProviderError('Gemini returned an empty response.');
    }
    return content;
  } catch (err) {
    if (err instanceof AiNotConfiguredError || err instanceof AiProviderError) {
      throw err;
    }
    throw new AiProviderError(
      err instanceof Error ? err.message : 'Unexpected AI provider error.'
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateImage(params: {
  prompt: string;
  size?: 'square' | 'landscape';
}): Promise<Buffer> {
  const status = getAiStatus();
  if (!status.provider || !status.imageModel) {
    throw new AiNotConfiguredError(
      'No image generation API key configured. Add OPENAI_API_KEY or GEMINI_API_KEY to .env.local to generate art automatically, or copy the composed prompt below.'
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
          `OpenAI image generation failed (${res.status}): ${errText.slice(0, 240)}`,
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
          throw new AiProviderError(`Failed to download generated image (${imgRes.status}).`);
        }
        return Buffer.from(await imgRes.arrayBuffer());
      }
      throw new AiProviderError('OpenAI image endpoint returned no image payload.');
    }

    // Gemini Imagen provider
    const apiKey = process.env.GEMINI_API_KEY!.trim();
    const model = status.imageModel;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:predict?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: [{ prompt: params.prompt }],
        parameters: {
          sampleCount: 1,
          aspectRatio: params.size === 'landscape' ? '4:3' : '1:1',
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new AiProviderError(
        `Gemini image generation failed (${res.status}): ${errText.slice(0, 240)}`,
        res.status
      );
    }

    const data = (await res.json()) as {
      predictions?: Array<{ bytesBase64Encoded?: string }>;
    };
    const b64 = data.predictions?.[0]?.bytesBase64Encoded;
    if (!b64) {
      throw new AiProviderError('Gemini Imagen returned no image data.');
    }
    return Buffer.from(b64, 'base64');
  } catch (err) {
    if (err instanceof AiNotConfiguredError || err instanceof AiProviderError) {
      throw err;
    }
    throw new AiProviderError(
      err instanceof Error ? err.message : 'Unexpected image generation error.'
    );
  } finally {
    clearTimeout(timeout);
  }
}

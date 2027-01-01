let currentClientWorldId: string | null = null;

export function getClientWorldId(): string | null {
  return currentClientWorldId;
}

export function setClientWorldId(worldId: string | null): void {
  currentClientWorldId = worldId && worldId.trim() ? worldId.trim() : null;
}

/**
 * Fetch wrapper that attaches X-Studio-World so multiple browser tabs
 * can stay independently scoped to different worlds.
 */
export async function worldFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const headers = new Headers(init?.headers);
  if (currentClientWorldId && !headers.has('x-studio-world')) {
    headers.set('x-studio-world', currentClientWorldId);
  }
  return fetch(input, {
    ...init,
    headers,
  });
}

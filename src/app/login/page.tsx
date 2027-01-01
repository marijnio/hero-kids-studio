'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Feather, Lock } from 'lucide-react';

function sanitizeClientNextPath(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return '/';
  }
  if (value === '/login' || value.startsWith('/login?')) {
    return '/';
  }
  return value;
}

function LoginForm() {
  const searchParams = useSearchParams();
  const safeNext = sanitizeClientNextPath(searchParams.get('next'));

  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data.error === 'string'
            ? data.error
            : 'Inloggen mislukt. Controleer het wachtwoord.'
        );
      }
      window.location.assign(safeNext);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Er ging iets mis bij het inloggen.'
      );
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="studio-password"
          className="block text-xs font-bold uppercase tracking-wide text-ink-muted mb-1.5"
        >
          Studiowachtwoord
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="studio-password"
            name="password"
            type="password"
            autoComplete="current-password"
            autoFocus
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Voer het wachtwoord in..."
            className="w-full rounded-xl border border-sand bg-white pl-10 pr-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-amber-brand/35 focus:border-amber-brand/60"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-crimson-brand/30 bg-crimson-soft px-3.5 py-2.5 text-xs font-medium text-crimson-brand"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || !password}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-deep disabled:opacity-60 transition-colors shadow-xs"
      >
        <span>{submitting ? 'Controleren...' : 'Open Campagnestudio'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-parchment">
      <div className="w-full max-w-md rounded-2xl border border-sand bg-cream p-7 shadow-lg space-y-6">
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-brand text-white shadow-xs">
            <Feather className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink">
              Hero Kids Studio
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              Log in met het studiowachtwoord om je campagne, plattegronden en
              kaarten te openen.
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="h-32 rounded-xl bg-linen animate-pulse border border-sand" />
          }
        >
          <LoginForm />
        </Suspense>

        <p className="text-[11px] text-center text-ink-soft leading-relaxed">
          Beveiligd met <code className="bg-linen px-1.5 py-0.5 rounded font-mono">STUDIO_PASSWORD</code>.
          Sessie blijft 14 dagen bewaard in dit apparaat.
        </p>
      </div>
    </div>
  );
}

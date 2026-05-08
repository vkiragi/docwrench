'use client';

import { useState, useTransition } from 'react';
import { Mail } from 'lucide-react';
import { loginAction } from './actions';

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={(fd) => {
        setError(null);
        startTransition(async () => {
          const res = await loginAction(fd);
          if (res?.error) setError(res.error);
        });
      }}
      className="space-y-3"
    >
      <label className="block">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Email
        </span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          autoFocus
          placeholder="you@example.com"
          className="mt-1 w-full px-3 py-2 rounded-sm border border-border/60 bg-background/40 text-[15px] outline-none focus:border-amber-400/60 focus:ring-1 focus:ring-amber-400/30"
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-sm bg-amber-400 text-black font-medium text-sm hover:bg-amber-300 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        <Mail className="size-4" strokeWidth={2.2} />
        {pending ? 'Sending…' : 'Send magic link'}
      </button>

      {error && (
        <p className="text-sm text-red-400 font-mono text-[12px]">{error}</p>
      )}
    </form>
  );
}

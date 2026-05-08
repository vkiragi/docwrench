import { redirect } from 'next/navigation';
import { Wrench, MailCheck } from 'lucide-react';
import { auth } from '@/auth';
import { LoginForm } from './login-form';

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ check?: string }>;
}) {
  const session = await auth();
  if (session?.user) redirect('/');

  const { check } = await searchParams;
  const sentEmail = check === 'email';

  return (
    <main className="min-h-dvh flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 mb-8 justify-center">
          <div className="size-7 rounded-[3px] bg-amber-400/95 flex items-center justify-center">
            <Wrench className="size-4 text-black" strokeWidth={2.4} />
          </div>
          <span className="font-mono text-[14px] tracking-[0.22em] uppercase font-semibold">
            Doc<span className="text-amber-300">·</span>Wrench
          </span>
        </div>

        {sentEmail ? (
          <div className="text-center space-y-3 rounded-sm border border-border/60 bg-card/40 p-6">
            <MailCheck className="size-8 text-amber-300 mx-auto" strokeWidth={1.6} />
            <h1 className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted-foreground">
              Check your email
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We sent you a sign-in link. Open it on this device to continue.
            </p>
            <p className="text-[11px] font-mono text-muted-foreground/70 pt-2 border-t border-border/40">
              Dev tip: open{' '}
              <a
                href="http://localhost:8025"
                target="_blank"
                rel="noreferrer"
                className="text-amber-300 hover:underline"
              >
                Mailpit
              </a>{' '}
              to read the link locally.
            </p>
          </div>
        ) : (
          <>
            <h1 className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted-foreground mb-3 text-center">
              Sign in
            </h1>
            <p className="text-[13px] text-muted-foreground mb-6 text-center">
              We&rsquo;ll email you a one-time link. No password.
            </p>
            <LoginForm />
          </>
        )}
      </div>
    </main>
  );
}

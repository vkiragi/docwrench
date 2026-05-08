import Link from 'next/link';
import { Wrench } from 'lucide-react';
import { getCurrentUserId } from '@/lib/single-user';
import { getVehicleForUser } from '@/lib/db/vehicles';
import type { Vehicle } from '@/lib/types';

// Single-user mode — UserMenu hidden, no avatar dropdown, no sign-out.
// Original imports kept here for the day we re-enable:
//   import { auth } from '@/auth';
//   import { UserMenu } from './user-menu';

function VehicleScopeTag({ vehicle }: { vehicle: Vehicle | null }) {
  const baseClass =
    'flex items-center gap-2 px-2.5 py-1 rounded-sm border bg-card/40 transition-colors';

  if (!vehicle) {
    return (
      <Link
        href="/garage/new"
        className={`${baseClass} border-border/60 hover:border-amber-400/40 hover:bg-card/80`}
      >
        <div className="size-1.5 rounded-full bg-muted-foreground/40" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Add your car
        </span>
      </Link>
    );
  }
  return (
    <Link
      href="/garage"
      className={`${baseClass} border-border/60 hover:border-amber-400/40 hover:bg-card/80`}
      aria-label="Open garage"
    >
      <div className="size-1.5 rounded-full bg-emerald-400 pulse-soft" />
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        <span className="text-foreground/85">
          {vehicle.year} {vehicle.model}
        </span>
        {vehicle.trim && (
          <span className="hidden sm:inline">
            {' · '}
            {vehicle.trim}
          </span>
        )}
      </span>
    </Link>
  );
}

export async function SiteHeader() {
  const userId = await getCurrentUserId();
  const vehicle = await getVehicleForUser(userId);

  return (
    <header className="sticky top-0 z-20 border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="max-w-3xl mx-auto px-4 sm:px-5 h-12 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="size-6 rounded-[3px] bg-amber-400/95 flex items-center justify-center">
            <Wrench className="size-3.5 text-black" strokeWidth={2.4} />
          </div>
          <span className="font-mono text-[13px] tracking-[0.22em] uppercase font-semibold">
            Doc<span className="text-amber-300">·</span>Wrench
          </span>
        </Link>

        <VehicleScopeTag vehicle={vehicle} />
      </div>
    </header>
  );
}

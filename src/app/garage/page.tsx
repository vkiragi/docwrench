import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Wrench, ArrowLeft } from 'lucide-react';
import { getCurrentUserId } from '@/lib/single-user';
import { getVehicleForUser } from '@/lib/db/vehicles';
import { DeleteVehicleButton } from './delete-button';

// Single-user mode — auth disabled. Original guard:
//   import { auth } from '@/auth';
//   const session = await auth();
//   if (!session?.user?.id) redirect('/login');

export const dynamic = 'force-dynamic';

function Row({ k, v }: { k: string; v: string | null | undefined }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2 border-b border-border/40 last:border-b-0">
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {k}
      </span>
      <span className="text-sm text-foreground/90 text-right">
        {v ?? <span className="text-muted-foreground/60">—</span>}
      </span>
    </div>
  );
}

export default async function GaragePage() {
  const userId = await getCurrentUserId();
  const vehicle = await getVehicleForUser(userId);
  if (!vehicle) redirect('/garage/new');

  return (
    <main className="min-h-dvh px-4 py-8">
      <div className="max-w-md mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="size-3" strokeWidth={2} />
          Back to chat
        </Link>

        <div className="flex items-center gap-2.5 mb-6">
          <div className="size-7 rounded-[3px] bg-amber-400/95 flex items-center justify-center">
            <Wrench className="size-4 text-black" strokeWidth={2.4} />
          </div>
          <h1 className="font-mono text-[14px] tracking-[0.22em] uppercase font-semibold">
            My Garage
          </h1>
        </div>

        <div className="rounded-sm border border-border/60 bg-card/40 p-5">
          <div className="mb-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Vehicle
            </div>
            <div className="text-xl font-medium mt-0.5">
              {vehicle.year} {vehicle.make} {vehicle.model}
              {vehicle.trim ? ` ${vehicle.trim}` : ''}
            </div>
            {vehicle.nickname && (
              <div className="text-sm text-amber-300/90 mt-0.5">
                &ldquo;{vehicle.nickname}&rdquo;
              </div>
            )}
          </div>

          <div className="space-y-0">
            <Row k="Body" v={vehicle.bodyStyle} />
            <Row k="Engine" v={vehicle.engine} />
            <Row k="Platform" v={vehicle.platform} />
            <Row
              k="Mileage"
              v={
                vehicle.currentMileage != null
                  ? `${vehicle.currentMileage.toLocaleString()} mi`
                  : null
              }
            />
            <Row k="VIN" v={vehicle.vin} />
            <Row
              k="Mods"
              v={vehicle.modNotes.length > 0 ? vehicle.modNotes.join(' · ') : null}
            />
          </div>
        </div>

        <p className="mt-4 text-[11px] font-mono text-muted-foreground/70 text-center">
          Editing comes in a later phase. For now, remove and re-add to change.
        </p>

        <div className="mt-6">
          <DeleteVehicleButton />
        </div>
      </div>
    </main>
  );
}

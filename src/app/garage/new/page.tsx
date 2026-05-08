import { redirect } from 'next/navigation';
import { getCurrentUserId } from '@/lib/single-user';
import { getVehicleForUser } from '@/lib/db/vehicles';
import { NewVehicleForm } from './new-vehicle-form';

// Single-user mode — auth disabled. Original guard:
//   import { auth } from '@/auth';
//   const session = await auth();
//   if (!session?.user?.id) redirect('/login');

export const dynamic = 'force-dynamic';

export default async function NewVehiclePage() {
  const userId = await getCurrentUserId();
  const existing = await getVehicleForUser(userId);
  if (existing) redirect('/garage');

  return (
    <main className="min-h-dvh flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <h1 className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted-foreground mb-2 text-center">
          Add your car
        </h1>
        <p className="text-[13px] text-muted-foreground mb-7 text-center leading-relaxed">
          DocWrench scopes every answer to your specific vehicle. You can add
          one car for now — multi-car support comes later.
        </p>
        <NewVehicleForm />
      </div>
    </main>
  );
}

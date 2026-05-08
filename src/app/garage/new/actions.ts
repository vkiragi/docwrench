'use server';

import { redirect } from 'next/navigation';
import { getCurrentUserId } from '@/lib/single-user';
import { createVehicle, getVehicleForUser } from '@/lib/db/vehicles';

// Single-user mode — auth disabled. Original guard:
//   import { auth } from '@/auth';
//   const session = await auth();
//   if (!session?.user?.id) return { error: 'Not signed in.' };

export async function createVehicleAction(
  formData: FormData,
): Promise<{ error?: string }> {
  const userId = await getCurrentUserId();

  // One vehicle per user for the entire MVP arc.
  const existing = await getVehicleForUser(userId);
  if (existing) redirect('/garage');

  const yearStr = String(formData.get('year') ?? '').trim();
  const make = String(formData.get('make') ?? '').trim();
  const model = String(formData.get('model') ?? '').trim();
  const trim = (formData.get('trim') as string | null)?.trim() || null;
  const bodyStyle = (formData.get('bodyStyle') as string | null)?.trim() || null;
  const engine = (formData.get('engine') as string | null)?.trim() || null;
  const platform = (formData.get('platform') as string | null)?.trim() || null;
  const vin = (formData.get('vin') as string | null)?.trim() || null;
  const nickname = (formData.get('nickname') as string | null)?.trim() || null;
  const mileageStr = (formData.get('currentMileage') as string | null)?.trim() || '';
  const modNotesStr = (formData.get('modNotes') as string | null)?.trim() || '';

  const year = parseInt(yearStr, 10);
  if (!Number.isFinite(year) || year < 1980 || year > 2100) {
    return { error: 'Invalid year.' };
  }
  if (!make) return { error: 'Make required.' };
  if (!model) return { error: 'Model required.' };

  const currentMileage = mileageStr
    ? Number.parseInt(mileageStr.replace(/[^\d]/g, ''), 10)
    : null;

  const modNotes = modNotesStr
    ? modNotesStr
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  await createVehicle(userId, {
    year,
    make,
    model,
    trim,
    bodyStyle,
    engine,
    platform,
    vin,
    nickname,
    currentMileage,
    modNotes,
  });

  redirect('/');
}

'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { pool } from '@/lib/db/pool';
import { getCurrentUserId } from '@/lib/single-user';

export async function deleteVehicleAction(): Promise<void> {
  const userId = await getCurrentUserId();
  await pool.query(`DELETE FROM vehicles WHERE owner_id = $1`, [userId]);
  revalidatePath('/');
  revalidatePath('/garage');
  redirect('/garage/new');
}

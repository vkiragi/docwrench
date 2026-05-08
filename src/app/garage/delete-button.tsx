'use client';

import { useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteVehicleAction } from './actions';

export function DeleteVehicleButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!confirm('Remove this vehicle? You can add a new one right after.')) return;
        startTransition(() => {
          void deleteVehicleAction();
        });
      }}
      className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-sm border border-red-500/30 bg-red-500/5 text-red-300 text-sm hover:bg-red-500/10 hover:border-red-500/50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
    >
      <Trash2 className="size-3.5" strokeWidth={2} />
      {pending ? 'Removing…' : 'Remove vehicle'}
    </button>
  );
}

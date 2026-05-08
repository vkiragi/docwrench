'use client';

import { useState, useTransition } from 'react';
import { Wrench } from 'lucide-react';
import { createVehicleAction } from './actions';

const fieldLabel =
  'block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1';
const fieldInput =
  'w-full px-3 py-2 rounded-sm border border-border/60 bg-background/40 text-[14px] outline-none focus:border-amber-400/60 focus:ring-1 focus:ring-amber-400/30';

export function NewVehicleForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={(fd) => {
        setError(null);
        startTransition(async () => {
          const res = await createVehicleAction(fd);
          if (res?.error) setError(res.error);
        });
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-1">
          <label className={fieldLabel}>Year</label>
          <select
            name="year"
            defaultValue="2009"
            required
            className={fieldInput}
          >
            <option value="2008">2008</option>
            <option value="2009">2009</option>
            <option value="2010">2010</option>
          </select>
        </div>
        <div className="col-span-1">
          <label className={fieldLabel}>Make</label>
          <select name="make" defaultValue="Subaru" required className={fieldInput}>
            <option value="Subaru">Subaru</option>
          </select>
        </div>
        <div className="col-span-1">
          <label className={fieldLabel}>Model</label>
          <select name="model" defaultValue="WRX" required className={fieldInput}>
            <option value="WRX">WRX</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={fieldLabel}>Trim</label>
          <select name="trim" defaultValue="" className={fieldInput}>
            <option value="">— none / base —</option>
            <option value="Premium">Premium</option>
            <option value="Limited">Limited</option>
          </select>
        </div>
        <div>
          <label className={fieldLabel}>Body</label>
          <select name="bodyStyle" defaultValue="sedan" className={fieldInput}>
            <option value="sedan">sedan</option>
            <option value="hatchback">hatchback</option>
          </select>
        </div>
      </div>

      <input type="hidden" name="engine" value="EJ255" />
      <input type="hidden" name="platform" value="GD" />

      <div>
        <label className={fieldLabel}>Nickname (optional)</label>
        <input
          name="nickname"
          placeholder="e.g. Bluebird"
          className={fieldInput}
          maxLength={40}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={fieldLabel}>VIN (optional)</label>
          <input
            name="vin"
            placeholder="JF1GH7..."
            className={`${fieldInput} font-mono`}
            maxLength={17}
            pattern="[A-HJ-NPR-Z0-9]{17}"
            title="17-character VIN"
          />
        </div>
        <div>
          <label className={fieldLabel}>Current mileage</label>
          <input
            name="currentMileage"
            inputMode="numeric"
            placeholder="91000"
            className={fieldInput}
          />
        </div>
      </div>

      <div>
        <label className={fieldLabel}>Mods (one per line, optional)</label>
        <textarea
          name="modNotes"
          rows={3}
          placeholder={'COBB stage 1 tune\nETS intercooler\nPerrin downpipe'}
          className={`${fieldInput} resize-y`}
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-sm bg-amber-400 text-black font-medium text-sm hover:bg-amber-300 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        <Wrench className="size-4" strokeWidth={2.2} />
        {pending ? 'Saving…' : 'Add vehicle'}
      </button>

      {error && (
        <p className="text-sm text-red-400 font-mono text-[12px]">{error}</p>
      )}
    </form>
  );
}

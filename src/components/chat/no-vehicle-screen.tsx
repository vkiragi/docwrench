import Link from 'next/link';
import { Wrench, ArrowRight } from 'lucide-react';

export function NoVehicleScreen() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-md text-center">
        <div className="inline-flex items-center justify-center mb-6">
          <div className="size-14 rounded-sm border border-amber-400/30 bg-[oklch(0.84_0.17_78/0.06)] flex items-center justify-center">
            <Wrench className="size-6 text-amber-400" strokeWidth={1.6} />
          </div>
        </div>

        <h1 className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted-foreground mb-3">
          Set up · step 1 of 1
        </h1>
        <p className="text-2xl sm:text-[28px] font-medium leading-tight mb-2">
          Add your car to get started.
        </p>
        <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed mb-8">
          DocWrench scopes every answer to your specific vehicle&rsquo;s year,
          trim, and history. One car for now &mdash; multi-car comes later.
        </p>

        <Link
          href="/garage/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-amber-400 text-black font-medium text-sm hover:bg-amber-300 transition-colors"
        >
          Add your car
          <ArrowRight className="size-4" strokeWidth={2.2} />
        </Link>
      </div>
    </div>
  );
}

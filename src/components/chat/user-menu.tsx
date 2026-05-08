'use client';

import Link from 'next/link';
import { CircleUser, Wrench, LogOut } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { signOutAction } from '@/lib/auth-actions';

export function UserMenu({ email }: { email: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="size-7 rounded-sm border border-border/60 bg-card/40 hover:bg-card/80 hover:border-amber-400/30 flex items-center justify-center transition-colors outline-none focus-visible:ring-1 focus-visible:ring-amber-400/40"
        aria-label="Account menu"
      >
        <CircleUser className="size-4 text-muted-foreground" strokeWidth={1.6} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6}>
        <div className="px-1.5 py-1 text-[11px] font-mono text-muted-foreground truncate max-w-[200px]">
          {email}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/garage" />}>
          <Wrench className="size-4" />
          My Garage
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            void signOutAction();
          }}
        >
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

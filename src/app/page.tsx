import { ChatShell } from '@/components/chat/chat-shell';
import { SiteHeader } from '@/components/chat/site-header';
import { NoVehicleScreen } from '@/components/chat/no-vehicle-screen';
import { getCurrentUserId } from '@/lib/single-user';
import { getVehicleForUser } from '@/lib/db/vehicles';

// Single-user mode — auth disabled. Original guard:
//   import { redirect } from 'next/navigation';
//   import { auth } from '@/auth';
//   const session = await auth();
//   if (!session?.user?.id) redirect('/login');

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const userId = await getCurrentUserId();
  const vehicle = await getVehicleForUser(userId);

  return (
    <main className="min-h-dvh flex flex-col">
      <SiteHeader />
      {vehicle ? <ChatShell /> : <NoVehicleScreen />}
    </main>
  );
}

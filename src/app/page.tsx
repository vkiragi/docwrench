import { ChatShell } from "@/components/chat/chat-shell";
import { SiteHeader } from "@/components/chat/site-header";

export default function HomePage() {
  return (
    <main className="min-h-dvh flex flex-col">
      <SiteHeader />
      <ChatShell />
    </main>
  );
}

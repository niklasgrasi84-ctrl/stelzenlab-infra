import { Sidebar } from "@/components/navigation/sidebar";
import { MobileTabBar } from "@/components/navigation/mobile-tab-bar";
import { Topbar } from "@/components/layout/topbar";
import { CommandPaletteProvider } from "@/components/command/command-palette-provider";
import { CommandPalette } from "@/components/command/command-palette";
import type { AppNotification, AuthSession } from "@/types";

export function AppShell({
  session,
  notifications,
  children,
}: {
  session: AuthSession;
  notifications: AppNotification[];
  children: React.ReactNode;
}) {
  return (
    <CommandPaletteProvider>
      <div className="flex h-dvh overflow-hidden bg-background">
        <Sidebar session={session} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar session={session} notifications={notifications} />
          <main className="flex-1 overflow-y-auto pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0">
            <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">{children}</div>
          </main>
        </div>
        <MobileTabBar />
        <CommandPalette />
      </div>
    </CommandPaletteProvider>
  );
}

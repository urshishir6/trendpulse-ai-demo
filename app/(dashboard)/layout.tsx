import { AIStatusProvider } from "@/components/layout/AIStatusContext";
import { FloatingAIChat } from "@/components/layout/FloatingAIChat";
import { MobileDock } from "@/components/layout/MobileDock";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";

export default function DashboardShellLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AIStatusProvider>
      <div className="relative min-h-screen">
        <Sidebar />
        <MobileDock />
        <div className="flex min-h-screen flex-col pb-[5.5rem] md:ml-[280px] md:pb-0">
          <TopBar />
          <main className="relative flex-1 px-4 pb-12 pt-1 md:px-8 md:pb-16">{children}</main>
        </div>
        <FloatingAIChat />
      </div>
    </AIStatusProvider>
  );
}

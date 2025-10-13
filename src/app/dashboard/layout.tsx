import { SidebarProvider } from '@/components/ui/sidebar';
import { MainNav } from '@/components/main-nav';
import { UserNav } from '@/components/user-nav';
import { Logo } from '@/components/logo';
import AnimatedLayout from '@/components/AnimatedLayout';
import { headers } from 'next/headers';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { AppProvider } from '@/context/app-context';


function DashboardNavContent({ children }: { children: React.ReactNode }) {
  const pathname = headers().get('x-pathname') || '/';

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="p-2">
            <Logo />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <MainNav />
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur-sm sm:px-6">
          <SidebarTrigger className="sm:hidden" />
          <div className="flex-1" />
          <ThemeToggle />
          <UserNav />
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <AnimatedLayout key={pathname}>
            {children}
          </AnimatedLayout>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppProvider>
      <DashboardNavContent>{children}</DashboardNavContent>
    </AppProvider>
  );
}

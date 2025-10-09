import { SidebarProvider, Sidebar, SidebarInset, SidebarHeader, SidebarContent, SidebarTrigger } from '@/components/ui/sidebar';
import { MainNav } from '@/components/main-nav';
import { UserNav } from '@/components/user-nav';
import { Logo } from '@/components/logo';
import Script from 'next/script';
import AnimatedLayout from '@/components/AnimatedLayout';
import { headers } from 'next/headers';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = headers().get('x-pathname') || '/';

  return (
    <>
      <Script
        src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`}
        strategy="beforeInteractive"
      />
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
        <SidebarInset>
          <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:justify-end">
            <SidebarTrigger className="sm:hidden" />
            <UserNav />
          </header>
          <main className="p-4 sm:p-6 lg:p-8">
            <AnimatedLayout key={pathname}>
              {children}
            </AnimatedLayout>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </>
  );
}

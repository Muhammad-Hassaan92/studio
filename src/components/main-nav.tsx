'use client';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Tractor,
  HeartPulse,
  Droplets,
  MessageSquare,
  Settings,
  PlusCircle,
  ScanSearch,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const menuItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/farm', label: 'My Farm', icon: Tractor },
  { href: '/dashboard/crop-health', label: 'Crop Health', icon: ScanSearch },
  { href: '/dashboard/add-crop', label: 'Add Crop', icon: PlusCircle },
  { href: '/dashboard/health', label: 'Yield', icon: HeartPulse },
  { href: '/dashboard/alerts', label: 'Irrigation Alerts', icon: Droplets },
  { href: '/dashboard/advisory', label: 'Advisory Feed', icon: MessageSquare },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function MainNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {menuItems.map(({ href, label, icon: Icon }) => (
        <SidebarMenuItem key={href}>
          <SidebarMenuButton
            asChild
            isActive={pathname === href}
            tooltip={label}
          >
            <Link href={href}>
              <Icon />
              <span>{label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

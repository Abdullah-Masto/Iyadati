'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Home, Users, HardDriveDownload, LogOut, Settings, PanelRight } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const navItems = [
  { href: '/dashboard', icon: Home, label: 'لوحة التحكم', exact: true },
  { href: '/dashboard/patients', icon: Users, label: 'المرضى' },
  { href: '/dashboard/backup', icon: HardDriveDownload, label: 'النسخ الاحتياطي' },
  { href: '/dashboard/settings', icon: Settings, label: 'الإعدادات' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [doctorName, setDoctorName] = React.useState('الطبيب');
  const [specialty, setSpecialty] = React.useState('التخصص');

  const updateProfile = () => {
    try {
      const savedProfile = localStorage.getItem('clinicProfile');
      if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        setDoctorName(profile.doctorName || 'الطبيب');
        setSpecialty(profile.specialty || 'التخصص');
      } else {
        setDoctorName('الطبيب');
        setSpecialty('التخصص');
      }
    } catch (error) {
      console.error("Failed to load clinic profile from localStorage", error);
    }
  }

  React.useEffect(() => {
    updateProfile();
    window.addEventListener('storage', updateProfile);
    return () => {
      window.removeEventListener('storage', updateProfile);
    }
  }, []);


  const getActiveLabel = () => {
    const activeItem = navItems.find(item => {
      if (item.exact) return pathname === item.href;
      return pathname.startsWith(item.href);
    });
    return activeItem?.label || 'لوحة التحكم';
  };

  return (
    <SidebarProvider>
      <Sidebar side="right" collapsible="icon" variant="inset">
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href}>
                  <SidebarMenuButton
                    isActive={item.exact ? pathname === item.href : pathname.startsWith(item.href)}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto w-full justify-start p-2">
                 <div className="flex items-center gap-2 w-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={`https://picsum.photos/seed/${doctorName}/100/100`} alt={doctorName} />
                      <AvatarFallback>{doctorName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="text-right group-data-[collapsible=icon]:hidden">
                      <p className="text-sm font-medium">{doctorName}</p>
                      <p className="text-xs text-muted-foreground">{specialty}</p>
                    </div>
                 </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuLabel>حسابي</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/settings">
                    <Settings className="ml-2 h-4 w-4" />
                    <span>الإعدادات</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    <LogOut className="ml-2 h-4 w-4" />
                    <span>تسجيل الخروج</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
            <SidebarTrigger className="flex items-center gap-2">
                <PanelRight />
            </SidebarTrigger>
            <h2 className="text-lg font-semibold">
                {getActiveLabel()}
            </h2>
        </header>
        <main className="flex-1 overflow-auto p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

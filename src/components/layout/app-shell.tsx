
'use client';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import { UserNav } from './user-nav';
import type { User } from '@/lib/types';
import { usePathname } from 'next/navigation';
import { NotificationBell } from './notification-bell';

type AppShellProps = {
  children: React.ReactNode;
  user: User;
  navItems: {
    href: string;
    title: string;
    icon: React.ReactNode;
    badge?: React.ReactNode;
  }[];
};

export function AppShell({ children, user, navItems }: AppShellProps) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar>
          <SidebarHeader className="p-4">
            <Link href="/dashboard" className="flex items-center gap-2">
              <Icons.logo className="w-8 h-8 text-primary" />
              <span className="text-lg font-bold text-sidebar-foreground">QuizWhiz</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href}>
                    <SidebarMenuButton isActive={pathname.startsWith(item.href)} tooltip={item.title}>
                      {item.icon}
                      <span>{item.title}</span>
                       {item.badge}
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-4">
            {/* The user nav will be here */}
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="flex h-16 items-center justify-between border-b bg-card px-6">
            <SidebarTrigger />
             <h1 className="text-xl font-semibold">
              {navItems.find((item) => pathname.startsWith(item.href))?.title || 'Dashboard'}
            </h1>
            <div className="flex items-center gap-4">
              <NotificationBell />
              <UserNav user={user} />
            </div>
          </header>
          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

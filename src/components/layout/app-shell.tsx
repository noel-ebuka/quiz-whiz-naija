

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
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import { UserNav } from './user-nav';
import type { User } from '@/lib/types';
import { usePathname } from 'next/navigation';
import { NotificationBell } from './notification-bell';
import { Input } from '../ui/input';
import { Search } from 'lucide-react';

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
      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6 sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="md:hidden"/>
            <Link href="/dashboard" className="flex items-center gap-2">
              <Icons.logo className="w-8 h-8 text-primary" />
            </Link>
             <div className="relative ml-4 hidden md:block">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search..."
                className="w-full rounded-lg bg-muted pl-8 md:w-[200px] lg:w-[320px]"
              />
            </div>
          </div>
           <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1">
              {navItems.slice(0,4).map(item => (
                 <Link href={item.href} key={item.href}>
                   <SidebarMenuButton 
                      isActive={pathname.startsWith(item.href)} 
                      tooltip={item.title} 
                      className="h-12 w-24 flex-col justify-center"
                      >
                      {item.icon}
                      <span className="text-xs mt-1">{item.title}</span>
                  </SidebarMenuButton>
                 </Link>
              ))}
            </div>
            <NotificationBell />
            <UserNav user={user} />
          </div>
        </header>

        <div className="flex flex-1">
            <Sidebar className="hidden md:flex w-80 flex-col">
                <SidebarContent className='py-4'>
                    <SidebarGroup>
                        <SidebarMenuItem>
                            <Link href="/dashboard" className="w-full">
                                <SidebarMenuButton>
                                    <Avatar className='h-8 w-8'>
                                        <AvatarImage src={`https://avatar.vercel.sh/${user.username}.png`} alt={`@${user.username}`} />
                                        <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <span>{user.username}</span>
                                </SidebarMenuButton>
                            </Link>
                        </SidebarMenuItem>
                        {navItems.map((item) => (
                           <SidebarMenuItem key={item.href}>
                            <Link href={item.href}>
                                <SidebarMenuButton isActive={pathname.startsWith(item.href)}>
                                {item.icon}
                                <span>{item.title}</span>
                                {item.badge}
                                </SidebarMenuButton>
                            </Link>
                            </SidebarMenuItem>
                        ))}
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>

            <main className="flex-1 p-4 sm:p-6 bg-muted/40">
                {children}
            </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

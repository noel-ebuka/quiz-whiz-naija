
'use client';
import { AppShell } from '@/components/layout/app-shell';
import { allUsers, loadData, userMessages } from '@/lib/data-manager';
import { LayoutDashboard, LifeBuoy, BrainCircuit, Wallet, Bell, Trophy, Settings, MessageSquare, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import type { User, Message } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { usePathname, useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      const currentUser = allUsers.find(u => u.id === userId);
      setUser(currentUser || null);
      if (currentUser) {
        setMessages(userMessages.filter(m => m.userId === currentUser.id));
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (!user && pathname !== '/login' && pathname !== '/register') {
        router.push('/login');
      } else if (user && (!user.securityQuestions || user.securityQuestions.length === 0)) {
        // If user is logged in but has no security questions, redirect them.
        router.push('/auth/security-questions');
      }
    }
  }, [isLoading, user, pathname, router]);

  const unreadMessages = messages.filter(m => !m.isRead).length;

  const navItems = [
    {
      href: '/dashboard',
      title: 'Dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      href: '/dashboard/social',
      title: 'Social',
      icon: <Users className="h-4 w-4" />,
    },
    {
      href: '/dashboard/quizzes',
      title: 'Quizzes',
      icon: <BrainCircuit className="h-4 w-4" />,
    },
    {
      href: '/dashboard/leaderboard',
      title: 'Leaderboard',
      icon: <Trophy className="h-4 w-4" />,
    },
    {
      href: '/dashboard/wallet',
      title: 'Wallet',
      icon: <Wallet className="h-4 w-4" />,
    },
     {
      href: '/dashboard/messages',
      title: 'Messages',
      icon: <MessageSquare className="h-4 w-4" />,
      badge: unreadMessages > 0 ? (
        <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
            {unreadMessages}
        </Badge>
      ) : null,
    },
    {
      href: '/dashboard/notifications',
      title: 'Notifications',
      icon: <Bell className="h-4 w-4" />,
    },
    {
      href: '/dashboard/support',
      title: 'Support',
      icon: <LifeBuoy className="h-4 w-4" />,
    },
     {
      href: '/dashboard/settings',
      title: 'Settings',
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  if (isLoading || !user || (user && (!user.securityQuestions || user.securityQuestions.length === 0))) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }
  
  return (
    <AppShell user={user} navItems={navItems}>
      {children}
    </AppShell>
  );
}

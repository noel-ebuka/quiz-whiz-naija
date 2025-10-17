
'use client';
import { AppShell } from '@/components/layout/app-shell';
import { userMessages, loadData } from '@/lib/data-manager';
import { LayoutDashboard, Users, CreditCard, BookCopy, Settings, MessageSquare, AreaChart, Wallet, ArrowRightLeft, BookText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { mockAdminUser } from '@/lib/placeholder-data';
import { useEffect, useState } from 'react';
import type { Message } from '@/lib/types';


export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const [messages, setMessages] = useState<Message[]>([]);

    useEffect(() => {
        loadData();
        setMessages([...userMessages]);
    }, []);

    const unreadMessages = messages.filter(m => !m.isRead).length;

  const navItems = [
    {
      href: '/admin',
      title: 'Dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      href: '/admin/analytics',
      title: 'Analytics',
      icon: <AreaChart className="h-4 w-4" />,
    },
    {
      href: '/admin/ledger',
      title: 'Ledger',
      icon: <BookText className="h-4 w-4" />,
    },
    {
      href: '/admin/users',
      title: 'Users',
      icon: <Users className="h-4 w-4" />,
    },
    {
      href: '/admin/payments',
      title: 'Payments',
      icon: <CreditCard className="h-4 w-4" />,
    },
    {
      href: '/admin/p2p',
      title: 'P2P',
      icon: <ArrowRightLeft className="h-4 w-4" />,
    },
     {
      href: '/admin/accounts',
      title: 'Accounts',
      icon: <Wallet className="h-4 w-4" />,
    },
    {
      href: '/admin/quizzes',
      title: 'Quizzes',
      icon: <BookCopy className="h-4 w-4" />,
    },
     {
      href: '/admin/messages',
      title: 'Messages',
      icon: <MessageSquare className="h-4 w-4" />,
      badge: unreadMessages > 0 ? (
        <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
            {unreadMessages}
        </Badge>
      ) : null,
    },
    {
      href: '/admin/settings',
      title: 'Settings',
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <AppShell user={mockAdminUser} navItems={navItems}>
      {children}
    </AppShell>
  );
}

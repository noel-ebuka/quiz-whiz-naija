

'use client';
import { AppShell } from '@/components/layout/app-shell';
import { allUsers, loadData, userMessages, allQuizzes, type Quiz } from '@/lib/data-manager';
import { Home, LifeBuoy, BrainCircuit, Wallet, Bell, Trophy, Settings, MessageSquare, Users, LayoutDashboard, CreditCard, ArrowRightLeft } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import type { User, Message } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { usePathname, useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const [activeQuizzes, setActiveQuizzes] = useState(allQuizzes.filter((q) => q.status === 'REGISTRATION_OPEN' || q.status === 'LIVE'));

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
     setLeaderboard([...allUsers].filter(u => !u.isAdmin).sort((a,b) => b.totalWinnings - a.totalWinnings).slice(0, 5));
    setActiveQuizzes(allQuizzes.filter((q) => q.status === 'REGISTRATION_OPEN' || q.status === 'LIVE'));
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
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      href: '/dashboard/quizzes',
      title: 'Quizzes',
      icon: <BrainCircuit className="h-5 w-5" />,
    },
    {
      href: '/dashboard/leaderboard',
      title: 'Leaderboard',
      icon: <Trophy className="h-5 w-5" />,
    },
    {
      href: '/dashboard/wallet',
      title: 'Wallet',
      icon: <Wallet className="h-5 w-5" />,
    },
     {
      href: '/dashboard/payments',
      title: 'Payments',
      icon: <CreditCard className="h-5 w-5" />,
    },
     {
      href: '/dashboard/p2p',
      title: 'P2P',
      icon: <ArrowRightLeft className="h-5 w-5" />,
    },
     {
      href: '/dashboard/messages',
      title: 'Messages',
      icon: <MessageSquare className="h-5 w-5" />,
      badge: unreadMessages > 0 ? (
        <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
            {unreadMessages}
        </Badge>
      ) : null,
    },
    {
      href: '/dashboard/notifications',
      title: 'Notifications',
      icon: <Bell className="h-5 w-5" />,
    },
    {
      href: '/dashboard/support',
      title: 'Support',
      icon: <LifeBuoy className="h-5 w-5" />,
    },
     {
      href: '/dashboard/settings',
      title: 'Settings',
      icon: <Settings className="h-5 w-5" />,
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
       <div className="grid grid-cols-1 xl:grid-cols-[1fr,320px] gap-6 items-start">
         <main className="flex-1 space-y-6">
            {children}
         </main>
         <aside className="hidden xl:block space-y-6 sticky top-[76px]">
             <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Quick Links</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2">
                    <Link href="/dashboard/quizzes"><Button variant="ghost" className="w-full justify-start">Find a Quiz</Button></Link>
                    <Link href="/dashboard/quizzes/my-quizzes"><Button variant="ghost" className="w-full justify-start">My Quizzes</Button></Link>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Top Earners</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {leaderboard.map((player, index) => (
                             <div key={player.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={`https://avatar.vercel.sh/${player.username}.png`} />
                                        <AvatarFallback>{player.username.charAt(0).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm font-medium">{player.username}</span>
                                </div>
                                <span className="font-mono text-sm text-primary font-semibold">₦{player.totalWinnings.toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
                <CardFooter>
                    <Link href="/dashboard/leaderboard" className="w-full">
                        <Button variant="outline" size="sm" className="w-full">
                            <Trophy className="mr-2 h-4 w-4" />
                            View Full Leaderboard
                        </Button>
                    </Link>
                </CardFooter>
            </Card>
         </aside>
      </div>
    </AppShell>
  );
}

    

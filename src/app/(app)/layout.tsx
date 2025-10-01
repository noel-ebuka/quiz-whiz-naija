
'use client';
import { AppShell } from '@/components/layout/app-shell';
import { mockUser, allUsers, mockAdminUser } from '@/lib/placeholder-data';
import { LayoutDashboard, LifeBuoy, BrainCircuit, Wallet, Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useRouter } from 'next/navigation';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      const currentUser = allUsers.find(u => u.id === userId);
      setUser(currentUser || null);
    } else {
       // If no user is logged in, redirect to login
      router.push('/login');
    }
    setIsLoading(false);
  }, [router]);

  const navItems = [
    {
      href: '/dashboard',
      title: 'Dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      href: '/dashboard/quizzes',
      title: 'Quizzes',
      icon: <BrainCircuit className="h-4 w-4" />,
    },
    {
      href: '/dashboard/wallet',
      title: 'Wallet',
      icon: <Wallet className="h-4 w-4" />,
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
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }
  
  if (!user) {
    // This can be a more friendly "access denied" page or a redirect
    return null; // router push is handling it
  }

  // Use mockAdminUser for admin-specific things if needed, but the user object is the logged-in user
  const displayUser = user.isAdmin ? mockAdminUser : user;

  return (
    <AppShell user={displayUser} navItems={navItems}>
      {children}
    </AppShell>
  );
}

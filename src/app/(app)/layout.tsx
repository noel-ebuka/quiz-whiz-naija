import { AppShell } from '@/components/layout/app-shell';
import { mockUser } from '@/lib/placeholder-data';
import { LayoutDashboard, LifeBuoy, BrainCircuit, Wallet, Bell } from 'lucide-react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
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

  return (
    <AppShell user={mockUser} navItems={navItems}>
      {children}
    </AppShell>
  );
}

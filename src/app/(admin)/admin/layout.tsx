import { AppShell } from '@/components/layout/app-shell';
import { mockAdminUser } from '@/lib/placeholder-data';
import { LayoutDashboard, Users, CreditCard, BookCopy, Settings } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const navItems = [
    {
      href: '/admin',
      title: 'Dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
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
      href: '/admin/quizzes',
      title: 'Quizzes',
      icon: <BookCopy className="h-4 w-4" />,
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

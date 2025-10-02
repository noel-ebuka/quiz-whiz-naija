
import { AppShell } from '@/components/layout/app-shell';
import { userMessages } from '@/lib/data-manager';
import { LayoutDashboard, Users, CreditCard, BookCopy, Settings, MessageSquare } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { mockAdminUser } from '@/lib/placeholder-data';


export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const unreadMessages = userMessages.filter(m => !m.isRead).length;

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

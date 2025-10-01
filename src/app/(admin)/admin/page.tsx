import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { allQuizzes, allUsers, pendingTransactions } from '@/lib/placeholder-data';
import { BookCopy, CreditCard, Users } from 'lucide-react';

export default function AdminDashboardPage() {
    const totalUsers = allUsers.length;
    const pendingPayments = pendingTransactions.length;
    const activeQuizzes = allQuizzes.filter(q => q.status === 'LIVE' || q.status === 'REGISTRATION_OPEN').length;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalUsers}</div>
          <p className="text-xs text-muted-foreground">Total registered users on the platform</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{pendingPayments}</div>
          <p className="text-xs text-muted-foreground">Manual deposits awaiting verification</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Quizzes</CardTitle>
          <BookCopy className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{activeQuizzes}</div>
          <p className="text-xs text-muted-foreground">Quizzes currently live or in registration</p>
        </CardContent>
      </Card>
    </div>
  );
}

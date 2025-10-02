
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { allQuizzes, allUsers, pendingTransactions, loadData } from '@/lib/data-manager';
import { BookCopy, CreditCard, Users, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function AdminDashboardPage() {
    const [totalUsers, setTotalUsers] = useState(0);
    const [pendingPayments, setPendingPayments] = useState(0);
    const [activeQuizzes, setActiveQuizzes] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadData();
        setTotalUsers(allUsers.length);
        setPendingPayments(pendingTransactions.length);
        setActiveQuizzes(allQuizzes.filter(q => q.status === 'LIVE' || q.status === 'REGISTRATION_OPEN').length);
        setIsLoading(false);
    }, []);

    if (isLoading) {
        return (
             <div className="flex justify-center items-center h-full">
                <LoadingSpinner />
            </div>
        )
    }

  return (
    <div className="grid gap-6">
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

        <div className="grid md:grid-cols-2 gap-6">
             <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                    <Link href="/admin/quizzes/create">
                        <Button className="w-full">Create Quiz</Button>
                    </Link>
                     <Link href="/admin/payments">
                        <Button variant="outline" className="w-full">Review Payments</Button>
                    </Link>
                     <Link href="/admin/users">
                        <Button variant="outline" className="w-full">Manage Users</Button>
                    </Link>
                     <Link href="/admin/settings">
                        <Button variant="secondary" className="w-full">Platform Settings</Button>
                    </Link>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Real-time Notifications</CardTitle>
                    <CardDescription>Recent platform activity.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-600">
                           <Users className="h-4 w-4" />
                        </div>
                        <div className="text-sm">
                            <p className="font-medium">New user registered: <span className="font-normal">funke_a</span></p>
                            <p className="text-xs text-muted-foreground">2 minutes ago</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                           <CreditCard className="h-4 w-4" />
                        </div>
                        <div className="text-sm">
                            <p className="font-medium">New deposit confirmed: <span className="font-normal">chinedu_okoro (₦5,000)</span></p>
                            <p className="text-xs text-muted-foreground">5 minutes ago</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-100 text-yellow-600">
                           <Bell className="h-4 w-4" />
                        </div>
                        <div className="text-sm">
                            <p className="font-medium">Quiz starting soon: <span className="font-normal">Naija Music & Afrobeats</span></p>
                            <p className="text-xs text-muted-foreground">10 minutes ago</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>

    </div>
  );
}

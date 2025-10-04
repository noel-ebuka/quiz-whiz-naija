
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { allQuizzes, allUsers, pendingTransactions, loadData } from '@/lib/data-manager';
import { BookCopy, CreditCard, Users, ArrowUpRight, Wallet, History, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const revenueData = [
    { name: 'Mon', prizePool: 2350, lateFees: 400, retakeFees: 150 },
    { name: 'Tue', prizePool: 4100, lateFees: 300, retakeFees: 250 },
    { name: 'Wed', prizePool: 3200, lateFees: 500, retakeFees: 100 },
    { name: 'Thu', prizePool: 5800, lateFees: 200, retakeFees: 400 },
    { name: 'Fri', prizePool: 4500, lateFees: 600, retakeFees: 50 },
    { name: 'Sat', prizePool: 7200, lateFees: 800, retakeFees: 300 },
    { name: 'Sun', prizePool: 6500, lateFees: 700, retakeFees: 200 },
];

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
        <div className="flex flex-col sm:flex-row justify-between items-start">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                <p className="text-muted-foreground">An overview of your platform's activity.</p>
            </div>
             <div className="flex items-center gap-2 mt-4 sm:mt-0">
                <Link href="/admin/quizzes/create">
                    <Button>Create Quiz</Button>
                </Link>
                <Link href="/admin/users">
                    <Button variant="outline">Manage Users</Button>
                </Link>
            </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">{totalUsers}</div>
                <p className="text-xs text-muted-foreground">+5 since last week</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">{pendingPayments}</div>
                <p className="text-xs text-muted-foreground">Review manual deposits now</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Quizzes</CardTitle>
                <BookCopy className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">{activeQuizzes}</div>
                <p className="text-xs text-muted-foreground">+2 starting soon</p>
                </CardContent>
            </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
                <CardHeader>
                    <CardTitle>Revenue This Week</CardTitle>
                     <CardDescription>A summary of revenue from different fee types.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={revenueData}>
                            <XAxis
                                dataKey="name"
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `₦${value / 1000}k`}
                            />
                            <Tooltip
                                cursor={{ fill: 'hsl(var(--muted))' }}
                                contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                                labelStyle={{ color: 'hsl(var(--foreground))' }}
                            />
                             <Legend iconSize={10} />
                            <Bar dataKey="prizePool" name="Prize Pool (Entry)" stackId="a" fill="hsl(var(--primary))" radius={[0, 0, 4, 4]} />
                            <Bar dataKey="lateFees" name="Late Fees" stackId="a" fill="hsl(var(--secondary))" />
                             <Bar dataKey="retakeFees" name="Retake Fees" stackId="a" fill="hsl(var(--accent-foreground))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Highlights</CardTitle>
                    <CardDescription>Recent important activities.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                           <Avatar className="h-8 w-8">
                                <AvatarImage src="https://avatar.vercel.sh/funke_a.png" />
                                <AvatarFallback>FA</AvatarFallback>
                            </Avatar>
                            <div className="text-sm">
                                <p className="font-medium">New user: funke_a</p>
                            </div>
                        </div>
                        <div className="text-sm text-green-600 flex items-center whitespace-nowrap">
                            <ArrowUpRight className="h-4 w-4" />
                            <span>+1 User</span>
                        </div>
                    </div>
                     <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src="https://avatar.vercel.sh/chinedu_okoro.png" />
                                <AvatarFallback>CO</AvatarFallback>
                            </Avatar>
                            <div className="text-sm">
                                <p className="font-medium">Deposit: chinedu_okoro</p>
                            </div>
                        </div>
                         <div className="text-sm text-green-600 flex items-center whitespace-nowrap">
                            <ArrowUpRight className="h-4 w-4" />
                            <span>₦5,000</span>
                        </div>
                    </div>
                     <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                           <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                               <Wallet className="h-4 w-4" />
                           </div>
                            <div className="text-sm">
                                <p className="font-medium">Late Fee Paid</p>
                            </div>
                        </div>
                         <Badge variant="outline" className="whitespace-nowrap">Music & Afrobeats</Badge>
                    </div>
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                           <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-100 text-yellow-600">
                               <RefreshCw className="h-4 w-4" />
                           </div>
                            <div className="text-sm">
                                <p className="font-medium">Retake Fee Paid</p>
                            </div>
                        </div>
                         <Badge variant="outline" className="whitespace-nowrap">World History</Badge>
                    </div>
                </CardContent>
            </Card>
        </div>

    </div>
  );
}

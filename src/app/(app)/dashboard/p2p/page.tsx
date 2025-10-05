
'use client';

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { allUsers, userTransactions, loadData } from '@/lib/data-manager';
import type { User, Transaction } from '@/lib/types';
import { useEffect, useMemo, useState } from 'react';
import { format, subDays, startOfWeek } from 'date-fns';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { SendMoneyDialog } from '../wallet/send-money-dialog';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const getWeeklyP2PData = (transactions: Transaction[], userId: string) => {
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday
    const days = Array.from({ length: 7 }, (_, i) => subDays(weekStart, -i));

    const dailyData = days.map(day => {
        const dayString = format(day, 'E'); // Mon, Tue, etc.
        const sent = transactions
            .filter(tx => tx.type === 'P2P Transfer' && tx.senderId === userId && format(new Date(tx.createdAt), 'E') === dayString)
            .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
        const received = transactions
            .filter(tx => tx.type === 'P2P Transfer' && tx.receiverId === userId && format(new Date(tx.createdAt), 'E') === dayString)
            .reduce((sum, tx) => sum + tx.amount, 0);

        return { date: dayString, Sent: sent, Received: received };
    });

    return dailyData;
};


export default function P2PPage() {
    const [user, setUser] = useState<User | null>(null);
    const [p2pTransactions, setP2PTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const updateData = () => {
        loadData();
        const userId = localStorage.getItem('loggedInUserId');
        if (userId) {
            const currentUser = allUsers.find(u => u.id === userId) || null;
            setUser(currentUser);
            if (currentUser) {
                const transactions = userTransactions.filter(tx => tx.type === 'P2P Transfer' && (tx.senderId === userId || tx.receiverId === userId));
                setP2PTransactions(transactions.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
            }
        }
        setIsLoading(false);
    };

    useEffect(() => {
        updateData();
    }, []);

    const weeklyData = useMemo(() => {
        if (!user) return [];
        return getWeeklyP2PData(userTransactions, user.id);
    }, [user, userTransactions]);


    if (isLoading || !user) {
        return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                <h1 className="text-3xl font-bold tracking-tight">P2P Transactions</h1>
                <p className="text-muted-foreground">Send and receive money from other users.</p>
                </div>
                <div className="mt-4 sm:mt-0">
                    <SendMoneyDialog user={user} onTransferSuccess={updateData} />
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>This Week's Activity</CardTitle>
                    <CardDescription>Your P2P transaction volume over the last 7 days.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={weeklyData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis
                            stroke="#888888"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => `₦${Number(value) / 1000}k`}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                                labelStyle={{ color: 'hsl(var(--foreground))' }}
                            />
                            <Legend iconSize={10} />
                            <Bar dataKey="Received" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="Sent" fill="hsl(var(--destructive))" radius={[0, 0, 4, 4]} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>A detailed log of all your peer-to-peer transfers.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Counterparty</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-right">Amount (₦)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {p2pTransactions.map(tx => {
                                const isSender = tx.senderId === user.id;
                                const counterparty = allUsers.find(u => u.id === (isSender ? tx.receiverId : tx.senderId));

                                return (
                                    <TableRow key={tx.id}>
                                        <TableCell>{format(new Date(tx.createdAt), 'MMM d, yyyy h:mm a')}</TableCell>
                                        <TableCell>
                                            <Badge variant={isSender ? 'destructive' : 'default'} className={isSender ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                                                {isSender ? <ArrowUp className="mr-1 h-3 w-3" /> : <ArrowDown className="mr-1 h-3 w-3" />}
                                                {isSender ? 'Sent' : 'Received'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{counterparty?.username || 'Unknown User'}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{tx.description || 'N/A'}</TableCell>
                                        <TableCell className={`text-right font-medium ${isSender ? 'text-red-600' : 'text-green-600'}`}>
                                            {isSender ? '-' : '+'}
                                            {Math.abs(tx.amount).toLocaleString()}
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                             {p2pTransactions.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        You have no P2P transactions yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
    )
}

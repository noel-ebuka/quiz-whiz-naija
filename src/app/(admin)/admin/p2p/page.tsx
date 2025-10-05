
'use client';

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { allUsers, userTransactions, loadData } from '@/lib/data-manager';
import type { User, Transaction } from '@/lib/types';
import { useEffect, useMemo, useState } from 'react';
import { format, subDays, startOfWeek } from 'date-fns';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const getWeeklyP2PData = (transactions: Transaction[]) => {
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday
    const days = Array.from({ length: 7 }, (_, i) => subDays(weekStart, -i));

    const dailyData = days.map(day => {
        const dayString = format(day, 'E'); // Mon, Tue, etc.
        const totalAmount = transactions
            .filter(tx => tx.type === 'P2P Transfer' && format(new Date(tx.createdAt), 'E') === dayString)
            .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

        // Since it's total volume, we only need one metric.
        // We divide by 2 because each P2P transaction creates two entries (one credit, one debit).
        return { date: dayString, Volume: totalAmount / 2 };
    });

    return dailyData;
};


export default function AdminP2PPage() {
    const [p2pTransactions, setP2PTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const updateData = () => {
        loadData();
        const transactions = userTransactions.filter(tx => tx.type === 'P2P Transfer');
        setP2PTransactions(transactions.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        setIsLoading(false);
    };

    useEffect(() => {
        updateData();
    }, []);

    const weeklyData = useMemo(() => {
        return getWeeklyP2PData(userTransactions);
    }, [userTransactions]);


    if (isLoading) {
        return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
    }

    return (
        <div className="space-y-6">
            <div>
            <h1 className="text-3xl font-bold tracking-tight">P2P Transactions</h1>
            <p className="text-muted-foreground">Monitor peer-to-peer transfers on the platform.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>This Week's Volume</CardTitle>
                    <CardDescription>Total P2P transaction volume over the last 7 days.</CardDescription>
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
                            <Bar dataKey="Volume" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>A detailed log of all peer-to-peer transfers.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Sender</TableHead>
                                <TableHead>Receiver</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-right">Amount (₦)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {p2pTransactions.filter(tx => tx.amount < 0).map(tx => { // Show only debit side to avoid duplicates
                                const sender = allUsers.find(u => u.id === tx.userId);
                                const description = tx.description || 'N/A';
                                const receiverName = description.startsWith('To: ') ? description.substring(4) : 'Unknown';

                                return (
                                    <TableRow key={tx.id}>
                                        <TableCell>{format(new Date(tx.createdAt), 'MMM d, yyyy h:mm a')}</TableCell>
                                        <TableCell>{sender?.username || 'Unknown User'}</TableCell>
                                        <TableCell>{receiverName}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{description}</TableCell>
                                        <TableCell className="text-right font-medium">
                                            {Math.abs(tx.amount).toLocaleString()}
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                             {p2pTransactions.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        No P2P transactions have occurred yet.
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

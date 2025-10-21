
'use client';

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState, useEffect, useMemo } from 'react';
import { loadData, userTransactions, allUsers } from '@/lib/data-manager';
import { format, subDays, startOfWeek, isWithinInterval, subMonths, getMonth, getYear } from 'date-fns';
import type { Transaction, User } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';


const processAnalyticsData = (transactions: Transaction[], users: User[], timeRange: '7d' | '30d' | '12m') => {
    const today = new Date();
    
    if (timeRange === '12m') {
        const startDate = subMonths(today, 11);
        const monthArray = Array.from({ length: 12 }, (_, i) => {
            const date = subMonths(today, 11 - i);
            return format(date, 'MMM yyyy');
        });
        
        const monthlyData: { [key: string]: any } = monthArray.reduce((acc, month) => {
            acc[month] = {
                date: month,
                prizePool: 0,
                lateFees: 0,
                retakeFees: 0,
                p2pVolume: 0,
                logins: 0,
                signups: 0,
                quizJoins: 0,
            };
            return acc;
        }, {} as { [key: string]: any });

        transactions.forEach(tx => {
            const txDate = new Date(tx.createdAt);
            if (isWithinInterval(txDate, { start: startDate, end: today })) {
                const formattedMonth = format(txDate, 'MMM yyyy');
                if (monthlyData[formattedMonth]) {
                    switch (tx.type) {
                        case 'Entry Fee':
                            monthlyData[formattedMonth].prizePool += Math.abs(tx.amount);
                            monthlyData[formattedMonth].quizJoins += 1;
                            break;
                        case 'Late Entry Fee':
                            monthlyData[formattedMonth].lateFees += Math.abs(tx.amount);
                            monthlyData[formattedMonth].quizJoins += 1;
                            break;
                        case 'Retake Fee':
                            monthlyData[formattedMonth].retakeFees += Math.abs(tx.amount);
                            break;
                        case 'P2P Transfer':
                            if (tx.amount < 0) {
                                monthlyData[formattedMonth].p2pVolume += Math.abs(tx.amount);
                            }
                            break;
                    }
                }
            }
        });
        
        users.forEach(user => {
            const userDate = new Date(user.createdAt);
            if (isWithinInterval(userDate, { start: startDate, end: today })) {
                const formattedMonth = format(userDate, 'MMM yyyy');
                if (monthlyData[formattedMonth]) {
                    monthlyData[formattedMonth].signups += 1;
                }
            }
            const lastLoginDate = new Date(user.lastLogin);
            if (isWithinInterval(lastLoginDate, { start: startDate, end: today })) {
                const formattedMonth = format(lastLoginDate, 'MMM yyyy');
                if (monthlyData[formattedMonth]) {
                    monthlyData[formattedMonth].logins += 1;
                }
            }
        });
        
        const revenueData = Object.values(monthlyData).map(d => ({ date: d.date.split(' ')[0], prizePool: d.prizePool, lateFees: d.lateFees, retakeFees: d.retakeFees }));
        const p2pData = Object.values(monthlyData).map(d => ({ date: d.date.split(' ')[0], Volume: d.p2pVolume }));
        const userActivityData = Object.values(monthlyData).map(d => ({ date: d.date.split(' ')[0], logins: d.logins, signups: d.signups }));
        const engagementData = Object.values(monthlyData).map(d => ({ date: d.date.split(' ')[0], quizJoins: d.quizJoins }));
        
        return { revenueData, p2pData, userActivityData, engagementData };

    } else { // '7d' or '30d'
        const daysToCover = timeRange === '7d' ? 7 : 30;
        const startDate = subDays(today, daysToCover - 1);

        const dateArray = Array.from({ length: daysToCover }, (_, i) => {
            const date = subDays(today, daysToCover - 1 - i);
            return format(date, 'MMM d');
        });

        const dailyData: { [key: string]: any } = dateArray.reduce((acc, date) => {
            acc[date] = {
                date,
                prizePool: 0,
                lateFees: 0,
                retakeFees: 0,
                p2pVolume: 0,
                logins: 0,
                signups: 0,
                quizJoins: 0,
            };
            return acc;
        }, {} as { [key: string]: any });

        transactions.forEach(tx => {
            const txDate = new Date(tx.createdAt);
            if (isWithinInterval(txDate, { start: startDate, end: today })) {
                const formattedDate = format(txDate, 'MMM d');
                if (dailyData[formattedDate]) {
                    switch (tx.type) {
                        case 'Entry Fee':
                            dailyData[formattedDate].prizePool += Math.abs(tx.amount);
                            dailyData[formattedDate].quizJoins += 1;
                            break;
                        case 'Late Entry Fee':
                            dailyData[formattedDate].lateFees += Math.abs(tx.amount);
                            dailyData[formattedDate].quizJoins += 1;
                            break;
                        case 'Retake Fee':
                            dailyData[formattedDate].retakeFees += Math.abs(tx.amount);
                            break;
                        case 'P2P Transfer':
                            if (tx.amount < 0) { 
                                dailyData[formattedDate].p2pVolume += Math.abs(tx.amount);
                            }
                            break;
                    }
                }
            }
        });

        users.forEach(user => {
            const userDate = new Date(user.createdAt);
            if (isWithinInterval(userDate, { start: startDate, end: today })) {
                const formattedDate = format(userDate, 'MMM d');
                if (dailyData[formattedDate]) {
                    dailyData[formattedDate].signups += 1;
                }
            }
            const lastLoginDate = new Date(user.lastLogin);
            if (isWithinInterval(lastLoginDate, { start: startDate, end: today })) {
                const formattedDate = format(lastLoginDate, 'MMM d');
                if (dailyData[formattedDate]) {
                    dailyData[formattedDate].logins += 1;
                }
            }
        });

        const revenueData = Object.values(dailyData).map(d => ({ date: d.date, prizePool: d.prizePool, lateFees: d.lateFees, retakeFees: d.retakeFees }));
        const p2pData = Object.values(dailyData).map(d => ({ date: d.date, Volume: d.p2pVolume }));
        const userActivityData = Object.values(dailyData).map(d => ({ date: d.date, logins: d.logins, signups: d.signups }));
        const engagementData = Object.values(dailyData).map(d => ({ date: d.date, quizJoins: d.quizJoins }));
        
        return { revenueData, p2pData, userActivityData, engagementData };
    }
};


export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '12m'>('7d');
  const [isLoading, setIsLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<ReturnType<typeof processAnalyticsData> | null>(null);

  useEffect(() => {
    loadData();
    const data = processAnalyticsData(userTransactions, allUsers, timeRange);
    setAnalyticsData(data);
    setIsLoading(false);
  }, [timeRange]);

  if (isLoading || !analyticsData) {
        return (
             <div className="flex justify-center items-center h-full">
                <LoadingSpinner />
            </div>
        );
    }
    
  const { revenueData, p2pData, userActivityData, engagementData } = analyticsData;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Platform Analytics</h1>
          <p className="text-muted-foreground">A detailed look at your platform's performance.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Select value={timeRange} onValueChange={(value) => setTimeRange(value as '7d' | '30d' | '12m')}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="12m">Last 12 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6">
         <div className="grid md:grid-cols-2 gap-6">
             <Card>
                <CardHeader>
                    <CardTitle>Revenue Breakdown</CardTitle>
                    <CardDescription>Total income from different fee types over the selected period.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={revenueData}>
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
                        <Bar dataKey="prizePool" name="Prize Pool (Entry)" stackId="a" fill="hsl(var(--primary))" radius={[0, 0, 4, 4]} />
                        <Bar dataKey="lateFees" name="Late Fees" stackId="a" fill="hsl(var(--secondary-foreground))" />
                        <Bar dataKey="retakeFees" name="Retake Fees" stackId="a" fill="hsl(var(--accent-foreground))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>P2P Transfer Volume</CardTitle>
                    <CardDescription>Total peer-to-peer transaction volume on the platform.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={p2pData}>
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
         </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>User Activity</CardTitle>
              <CardDescription>User logins and signups over the selected period.</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={userActivityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Legend iconSize={10}/>
                  <Line type="monotone" dataKey="logins" name="Logins" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
                  <Line type="monotone" dataKey="signups" name="Signups" stroke="hsl(var(--secondary-foreground))" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Platform Engagement</CardTitle>
              <CardDescription>Number of quizzes joined by users.</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={engagementData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Legend iconSize={10}/>
                  <Line type="monotone" dataKey="quizJoins" name="Quizzes Joined" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

    
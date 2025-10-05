
'use client';

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';

const revenueData = [
  { date: 'Mon', prizePool: 2350, lateFees: 400, retakeFees: 150 },
  { date: 'Tue', prizePool: 4100, lateFees: 300, retakeFees: 250 },
  { date: 'Wed', prizePool: 3200, lateFees: 500, retakeFees: 100 },
  { date: 'Thu', prizePool: 5800, lateFees: 200, retakeFees: 400 },
  { date: 'Fri', prizePool: 4500, lateFees: 600, retakeFees: 50 },
  { date: 'Sat', prizePool: 7200, lateFees: 800, retakeFees: 300 },
  { date: 'Sun', prizePool: 6500, lateFees: 700, retakeFees: 200 },
];

const p2pData = [
  { date: 'Mon', Sent: 1500, Received: 2200 },
  { date: 'Tue', Sent: 1800, Received: 1500 },
  { date: 'Wed', Sent: 2500, Received: 3200 },
  { date: 'Thu', Sent: 2000, Received: 1800 },
  { date: 'Fri', Sent: 3000, Received: 2500 },
  { date: 'Sat', Sent: 4500, Received: 4000 },
  { date: 'Sun', Sent: 4200, Received: 3800 },
];

const userActivityData = [
  { date: 'Mon', logins: 150, signups: 20 },
  { date: 'Tue', logins: 180, signups: 25 },
  { date: 'Wed', logins: 220, signups: 30 },
  { date: 'Thu', logins: 200, signups: 28 },
  { date: 'Fri', logins: 250, signups: 40 },
  { date: 'Sat', logins: 300, signups: 50 },
  { date: 'Sun', logins: 280, signups: 45 },
];

const engagementData = [
  { date: 'Mon', quizJoins: 50 },
  { date: 'Tue', quizJoins: 65 },
  { date: 'Wed', quizJoins: 80 },
  { date: 'Thu', quizJoins: 70 },
  { date: 'Fri', quizJoins: 90 },
  { date: 'Sat', quizJoins: 110 },
  { date: 'Sun', quizJoins: 100 },
];

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('7d');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Platform Analytics</h1>
          <p className="text-muted-foreground">A detailed look at your platform's performance.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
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
                            <Bar dataKey="Received" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="Sent" fill="hsl(var(--destructive))" radius={[0, 0, 4, 4]} />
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

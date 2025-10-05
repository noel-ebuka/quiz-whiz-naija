
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { userTransactions, allQuizzes, loadData, type Transaction, type Quiz } from '@/lib/data-manager';
import { format } from 'date-fns';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

type AccountType = 'Entry Fee' | 'Late Entry Fee' | 'Retake Fee';

export default function AccountsPage() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadData();
        setTransactions([...userTransactions]);
        setQuizzes([...allQuizzes]);
        setIsLoading(false);
    }, []);

    const getTransactionsForAccount = (accountType: AccountType) => {
        return transactions
            .filter(t => t.type === accountType && t.status === 'COMPLETED')
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    };

    const getAccountTotal = (accountType: AccountType) => {
        return transactions
            .filter(t => t.type === accountType && t.status === 'COMPLETED')
            .reduce((acc, t) => acc + Math.abs(t.amount), 0);
    };

    const getQuizTitle = (quizId?: string) => {
        if (!quizId) return 'N/A';
        const quiz = quizzes.find(q => q.id === quizId);
        return quiz ? quiz.title : 'Unknown Quiz';
    };
    
    if (isLoading) {
        return (
             <div className="flex justify-center items-center h-full">
                <LoadingSpinner />
            </div>
        );
    }

    const AccountTabContent = ({ accountType, title, description }: { accountType: AccountType, title: string, description: string }) => {
        const accountTransactions = getTransactionsForAccount(accountType);
        const total = getAccountTotal(accountType);
        
        return (
             <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <div>
                        <CardTitle>{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-muted-foreground">Total Balance</p>
                        <p className="text-2xl font-bold">₦{total.toLocaleString()}</p>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>User</TableHead>
                                <TableHead>Quiz</TableHead>
                                <TableHead className="text-right">Amount (₦)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {accountTransactions.length > 0 ? (
                                accountTransactions.map(tx => (
                                    <TableRow key={tx.id}>
                                        <TableCell>{format(new Date(tx.createdAt), 'MMM d, yyyy h:mm a')}</TableCell>
                                        <TableCell>{tx.username}</TableCell>
                                        <TableCell className="max-w-[200px] truncate">{getQuizTitle(tx.quizId)}</TableCell>
                                        <TableCell className="text-right font-medium">{Math.abs(tx.amount).toLocaleString()}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">No transactions found for this account.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        );
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Financial Accounts</h1>
            <Tabs defaultValue="prize_pool">
                <TabsList>
                    <TabsTrigger value="prize_pool">Prize Pool</TabsTrigger>
                    <TabsTrigger value="late_fees">Late Fees</TabsTrigger>
                    <TabsTrigger value="retake_fees">Retake Fees</TabsTrigger>
                </TabsList>
                <TabsContent value="prize_pool">
                    <AccountTabContent 
                        accountType="Entry Fee"
                        title="Prize Pool Account"
                        description="Funds collected from standard quiz entry fees."
                    />
                </TabsContent>
                <TabsContent value="late_fees">
                    <AccountTabContent 
                        accountType="Late Entry Fee"
                        title="Late Fees Account"
                        description="Revenue generated from users joining after the registration deadline."
                    />
                </TabsContent>
                <TabsContent value="retake_fees">
                     <AccountTabContent 
                        accountType="Retake Fee"
                        title="Retake Fees Account"
                        description="Revenue generated from users retaking a completed quiz."
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}

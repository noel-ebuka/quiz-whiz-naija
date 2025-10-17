
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { userTransactions, loadData, type Transaction } from '@/lib/data-manager';
import { format } from 'date-fns';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';

export default function LedgerPage() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');

    useEffect(() => {
        loadData();
        const sortedTransactions = [...userTransactions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setTransactions(sortedTransactions);
        setIsLoading(false);
    }, []);

    const filteredTransactions = useMemo(() => {
        return transactions.filter(tx => {
            const typeMatch = filterType === 'all' || tx.type === filterType;
            const searchMatch = searchTerm === '' ||
                (tx.username && tx.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
                tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (tx.description && tx.description.toLowerCase().includes(searchTerm.toLowerCase()));
            
            return typeMatch && searchMatch;
        });
    }, [transactions, searchTerm, filterType]);

    const transactionTypes = useMemo(() => {
        return ['all', ...Array.from(new Set(transactions.map(tx => tx.type)))];
    }, [transactions]);
    
    const statusVariant: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
        COMPLETED: 'default',
        PENDING: 'secondary',
        PROCESSING: 'outline',
        REJECTED: 'destructive',
        FAILED: 'destructive',
        EXPIRED: 'destructive',
    };

    if (isLoading) {
        return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Platform Ledger</CardTitle>
                <CardDescription>A comprehensive record of all transactions on the platform.</CardDescription>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by user, description, or ID..."
                            className="pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Select value={filterType} onValueChange={setFilterType}>
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <SelectValue placeholder="Filter by type" />
                        </SelectTrigger>
                        <SelectContent>
                            {transactionTypes.map(type => (
                                <SelectItem key={type} value={type}>{type === 'all' ? 'All Types' : type}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>User</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead className="text-right">Amount (₦)</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredTransactions.length > 0 ? (
                            filteredTransactions.map(tx => (
                                <TableRow key={tx.id}>
                                    <TableCell>{format(new Date(tx.createdAt), 'MMM d, yyyy h:mm a')}</TableCell>
                                    <TableCell>{tx.username || 'N/A'}</TableCell>
                                    <TableCell>
                                      <div className="flex items-center gap-2">
                                        {tx.amount > 0 ? <ArrowDown className="h-4 w-4 text-green-600" /> : <ArrowUp className="h-4 w-4 text-red-600" />}
                                        {tx.type}
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={statusVariant[tx.status] || 'secondary'}>
                                            {tx.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                                        {tx.description || tx.transactionHash || 'N/A'}
                                    </TableCell>
                                    <TableCell className={`text-right font-medium ${tx.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()}
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-24">No transactions found.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

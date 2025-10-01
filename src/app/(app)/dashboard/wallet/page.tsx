import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { mockUser, userTransactions } from '@/lib/placeholder-data';
import { format } from 'date-fns';
import { DepositDialog } from './deposit-dialog';

export default function WalletPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>My Wallet</CardTitle>
            <CardDescription>Manage your funds and view your transaction history.</CardDescription>
          </div>
          <DepositDialog />
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-primary">₦{mockUser.balance.toLocaleString('en-NG')}</div>
          <p className="text-sm text-muted-foreground">Available Balance</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>A record of your recent deposits, quiz entries, and winnings.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount (₦)</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userTransactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell>{format(new Date(tx.createdAt), 'MMM d, yyyy')}</TableCell>
                  <TableCell>{tx.type}</TableCell>
                  <TableCell
                    className={`text-right font-medium ${
                      tx.amount > 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {tx.amount.toLocaleString('en-NG')}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={tx.status === 'COMPLETED' ? 'default' : 'secondary'} className={tx.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : ''}>
                      {tx.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

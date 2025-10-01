
'use client';
import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { allUsers, type User } from '@/lib/placeholder-data';
import { MoreHorizontal, MessageSquare, Upload, Download } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import Papa from 'papaparse';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>(() => [...allUsers]);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleToggleAdmin = (userId: string) => {
    setUsers(currentUsers => currentUsers.map(user => {
      if (user.id === userId) {
        toast({
          title: 'User Role Updated',
          description: `${user.username} has been ${user.isAdmin ? 'demoted to User' : 'promoted to Admin'}.`
        });
        // Also update the source array
        const sourceUser = allUsers.find(u => u.id === userId);
        if (sourceUser) sourceUser.isAdmin = !sourceUser.isAdmin;
        return { ...user, isAdmin: !user.isAdmin };
      }
      return user;
    }));
  };

  const handleToggleStatus = (userId: string) => {
    setUsers(currentUsers => currentUsers.map(user => {
      if (user.id === userId) {
        const newStatus = user.accountStatus === 'Active' ? 'Inactive' : 'Active';
        toast({
          title: 'User Status Updated',
          description: `${user.username}'s account has been set to ${newStatus}.`
        });
         // Also update the source array
        const sourceUser = allUsers.find(u => u.id === userId);
        if (sourceUser) sourceUser.accountStatus = newStatus;
        return { ...user, accountStatus: newStatus };
      }
      return user;
    }));
  };

  const handleExportCSV = () => {
    const csv = Papa.unparse(users.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      balance: user.balance,
      totalWinnings: user.totalWinnings,
      isAdmin: user.isAdmin,
      accountStatus: user.accountStatus,
      createdAt: user.createdAt,
      whatsappNumber: user.whatsappNumber || '',
    })));

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'users.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const newUsers = results.data as any[];
        let addedCount = 0;
        let skippedCount = 0;

        const updatedUsers = [...allUsers];

        newUsers.forEach(newUser => {
          if (newUser.email && newUser.username && !allUsers.some(u => u.email === newUser.email)) {
            const user: User = {
              id: `user-${Date.now()}-${Math.random()}`,
              username: newUser.username,
              email: newUser.email,
              isAdmin: newUser.isAdmin === 'true' || newUser.isAdmin === true,
              balance: Number(newUser.balance) || 0,
              totalWinnings: Number(newUser.totalWinnings) || 0,
              accountStatus: newUser.accountStatus === 'Active' ? 'Active' : 'Inactive',
              createdAt: new Date().toISOString(),
              lastLogin: new Date().toISOString(),
              whatsappNumber: newUser.whatsappNumber,
            };
            updatedUsers.push(user);
            addedCount++;
          } else {
            skippedCount++;
          }
        });
        
        allUsers.length = 0;
        Array.prototype.push.apply(allUsers, updatedUsers);
        setUsers([...allUsers]);

        toast({
          title: 'Import Complete',
          description: `${addedCount} users added. ${skippedCount} users skipped (already exist or invalid data).`,
        });
      },
      error: (error) => {
        toast({
          variant: 'destructive',
          title: 'Import Failed',
          description: error.message,
        });
      }
    });

    // Reset file input
    if(event.target) {
        event.target.value = '';
    }
  };


  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>User Management</CardTitle>
          <CardDescription>View and manage all registered users.</CardDescription>
        </div>
        <div className="flex gap-2">
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileImport}
                accept=".csv"
            />
            <Button variant="outline" onClick={handleImportClick}>
                <Upload className="mr-2 h-4 w-4" />
                Import Users
            </Button>
            <Button variant="outline" onClick={handleExportCSV}>
                <Download className="mr-2 h-4 w-4" />
                Export CSV
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Username</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Balance (₦)</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.username}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant={user.isAdmin ? 'default' : 'secondary'}>
                    {user.isAdmin ? 'Admin' : 'User'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={user.accountStatus === 'Active' ? 'outline' : 'destructive'}
                  className={user.accountStatus === 'Active' ? 'border-green-600 text-green-600' : ''}
                  >
                    {user.accountStatus}
                  </Badge>
                </TableCell>
                <TableCell>{user.balance.toLocaleString()}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                       <Link href={`/admin/messages/new?userId=${user.id}`}>
                        <DropdownMenuItem>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Message User
                        </DropdownMenuItem>
                       </Link>
                       <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleToggleAdmin(user.id)}>{user.isAdmin ? 'Demote to User' : 'Promote to Admin'}</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleToggleStatus(user.id)}>{user.accountStatus === 'Active' ? 'Deactivate' : 'Activate'} User</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

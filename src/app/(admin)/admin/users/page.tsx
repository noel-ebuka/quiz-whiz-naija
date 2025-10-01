
'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { allUsers, type User } from '@/lib/placeholder-data';
import { MoreHorizontal, MessageSquare } from 'lucide-react';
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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>(allUsers);
  const { toast } = useToast();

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


  return (
    <Card>
      <CardHeader>
        <CardTitle>User Management</CardTitle>
        <CardDescription>View and manage all registered users.</CardDescription>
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
            {allUsers.map((user) => (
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



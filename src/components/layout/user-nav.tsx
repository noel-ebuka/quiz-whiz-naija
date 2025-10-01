
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CreditCard, LayoutGrid, LogOut, User as UserIcon, Shield } from 'lucide-react';
import type { User } from '@/lib/types';
import { ThemeToggle } from './theme-toggle';

type UserNavProps = {
  user: User;
};

export function UserNav({ user }: UserNavProps) {
  const pathname = usePathname();
  const isAdminView = pathname.startsWith('/admin');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src={`https://avatar.vercel.sh/${user.username}.png`} alt={`@${user.username}`} />
            <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.username}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {isAdminView ? (
            <Link href="/dashboard">
                <DropdownMenuItem>
                <LayoutGrid className="mr-2 h-4 w-4" />
                <span>View User Dashboard</span>
                </DropdownMenuItem>
            </Link>
          ) : (
            <>
                <Link href="/dashboard">
                    <DropdownMenuItem>
                    <LayoutGrid className="mr-2 h-4 w-4" />
                    <span>Dashboard</span>
                    </DropdownMenuItem>
                </Link>
                <Link href="/dashboard/wallet">
                    <DropdownMenuItem>
                    <CreditCard className="mr-2 h-4 w-4" />
                    <span>Wallet</span>
                    </DropdownMenuItem>
                </Link>
            </>
          )}

          {user.isAdmin && (
            <Link href="/admin">
                <DropdownMenuItem>
                    <Shield className="mr-2 h-4 w-4" />
                    <span>Admin Panel</span>
                </DropdownMenuItem>
            </Link>
          )}

        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <ThemeToggle />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <Link href="/">
            <DropdownMenuItem>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
            </DropdownMenuItem>
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

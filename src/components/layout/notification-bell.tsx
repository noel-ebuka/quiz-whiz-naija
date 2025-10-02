
'use client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import Link from 'next/link';
import { userNotifications } from '@/lib/data-manager';
import { formatDistanceToNow } from 'date-fns';
import { useNotificationSound } from '@/hooks/use-notification-sound';
import { useEffect, useRef } from 'react';

export function NotificationBell() {
  const { unreadCount, playSound } = useNotificationSound();
  const prevUnreadCountRef = useRef(unreadCount);
  
  const recentNotifications = userNotifications
    .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  useEffect(() => {
    if (unreadCount > prevUnreadCountRef.current) {
      playSound();
    }
    prevUnreadCountRef.current = unreadCount;
  }, [unreadCount, playSound]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
          )}
          <span className="sr-only">Toggle notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 md:w-96" align="end">
        <DropdownMenuLabel className="flex justify-between items-center">
          <span>Notifications</span>
          {unreadCount > 0 && (
            <span className="text-xs bg-primary text-primary-foreground rounded-full px-2 py-0.5">
              {unreadCount} New
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="p-1 max-h-80 overflow-y-auto">
          {recentNotifications.length > 0 ? (
            recentNotifications.map((notification) => (
              <DropdownMenuItem key={notification.id} asChild className='h-auto'>
                <Link href="/dashboard/notifications" className="flex flex-col items-start gap-2 rounded-lg p-2 transition-colors hover:bg-muted/50 w-full">
                    <p className="font-semibold text-sm">{notification.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
                    <p className="text-xs text-muted-foreground/80">{formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}</p>
                </Link>
              </DropdownMenuItem>
            ))
          ) : (
            <div className="text-center text-sm text-muted-foreground p-4">You have no new notifications.</div>
          )}
        </div>
         <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
            <Link href='/dashboard/notifications' className='justify-center'>
                <Button variant='link' className='w-full'>View All Notifications</Button>
            </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

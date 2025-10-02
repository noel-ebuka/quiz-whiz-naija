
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
import { userNotifications, saveData, loadData } from '@/lib/data-manager';
import { formatDistanceToNow } from 'date-fns';
import { useNotificationSound } from '@/hooks/use-notification-sound';
import { useEffect, useRef, useState } from 'react';
import type { Notification } from '@/lib/types';

export function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [currentNotifications, setCurrentNotifications] = useState<Notification[]>([]);
  const { playSound } = useNotificationSound();
  const prevUnreadCountRef = useRef(0);

  useEffect(() => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      const userNotifs = userNotifications.filter(n => n.userId === userId);
      const initialUnread = userNotifs.filter(n => !n.read).length;
      
      setUnreadCount(initialUnread);
      prevUnreadCountRef.current = initialUnread;

      setCurrentNotifications(
        userNotifs
          .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5)
      );
    }
  }, []);

  useEffect(() => {
    // This effect runs only when the unread count changes.
    if (unreadCount > prevUnreadCountRef.current) {
      playSound();
    }
    prevUnreadCountRef.current = unreadCount;
  }, [unreadCount, playSound]);

  const handleMarkAllRead = () => {
    const userId = localStorage.getItem('loggedInUserId');
    if (!userId) return;

    let changed = false;
    userNotifications.forEach(n => {
        if(n.userId === userId && !n.read) {
            n.read = true;
            changed = true;
        }
    });

    if(changed) {
        saveData();
        setUnreadCount(0); // Immediately update UI
        // Update the visual state of the notifications in the dropdown
        setCurrentNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
  }

  const refreshNotifications = () => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      const userNotifs = userNotifications.filter(n => n.userId === userId);
      const newUnreadCount = userNotifs.filter(n => !n.read).length;
      setUnreadCount(newUnreadCount);
      setCurrentNotifications(
        userNotifs
          .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5)
      );
    }
  }


  return (
    <DropdownMenu onOpenChange={(open) => open && refreshNotifications()}>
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
            <Button variant="link" className='p-0 h-auto text-xs' onClick={handleMarkAllRead}>Mark all as read</Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="p-1 max-h-80 overflow-y-auto">
          {currentNotifications.length > 0 ? (
            currentNotifications.map((notification) => (
              <DropdownMenuItem key={notification.id} asChild className='h-auto'>
                <Link href="/dashboard/notifications" className={`flex flex-col items-start gap-2 rounded-lg p-2 transition-colors hover:bg-muted/50 w-full ${!notification.read && 'bg-primary/5'}`}>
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

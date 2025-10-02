
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { userNotifications, loadData } from '@/lib/data-manager';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function NotificationsPage() {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const loggedInUserId = localStorage.getItem('loggedInUserId');
    if(loggedInUserId) {
        setUserId(loggedInUserId);
        loadData();
    }
  }, []);

  if (userId === null) {
      return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>
  }

  const notificationsForUser = userNotifications
    .filter(n => n.userId === userId)
    .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>
          Here are your latest updates and alerts.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {notificationsForUser.length > 0 ? notificationsForUser.map((notification) => (
            <div
              key={notification.id}
              className={cn(
                'flex items-start gap-4 rounded-lg border p-4',
                !notification.read && 'bg-primary/5'
              )}
            >
              <div className={cn('mt-1 h-8 w-8 rounded-full flex items-center justify-center', !notification.read ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground')}>
                <Bell className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">{notification.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {notification.message}
                </p>
                 <p className="text-xs text-muted-foreground mt-2">
                  {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                </p>
              </div>
            </div>
          )) : (
            <div className="text-center text-muted-foreground py-10">You have no notifications.</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

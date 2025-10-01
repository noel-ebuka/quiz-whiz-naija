import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <Icons.logo className="h-12 w-12 animate-spin text-primary" />
    </div>
  );
}

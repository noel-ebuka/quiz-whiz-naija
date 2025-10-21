import { Icons } from '@/components/icons';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center gap-2">
          <Link href="/" className="flex items-center gap-2 text-primary">
            <Icons.logo className="h-8 w-8" />
            <span className="text-2xl font-bold text-foreground">QuizWhiz Naija</span>
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}

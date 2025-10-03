
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function TermsOfServicePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
        <header className="px-4 lg:px-6 h-16 flex items-center bg-card/80 backdrop-blur-sm sticky top-0 z-50 border-b">
            <Link href="/" className="flex items-center justify-center gap-2">
                <Icons.logo className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold">QuizWhiz Naija</span>
            </Link>
             <nav className="ml-auto flex gap-4 sm:gap-6">
                <Link href="/login">
                    <Button variant="ghost">Login</Button>
                </Link>
                <Link href="/register">
                    <Button>Sign Up</Button>
                </Link>
            </nav>
        </header>

        <main className="flex-1 container mx-auto py-12 px-4 md:px-6">
            <div className="max-w-4xl mx-auto space-y-6">
                 <Link href="/">
                    <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" />Back to Home</Button>
                </Link>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-3xl font-headline">Terms of Service</CardTitle>
                        <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
                    </CardHeader>
                    <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                        <p>Please read these Terms of Service carefully before using the QuizWhiz Naija website and services.</p>
                        
                        <h3 className="font-semibold text-xl">1. Agreement to Terms</h3>
                        <p>By accessing or using our services, you agree to be bound by these Terms. If you disagree with any part of the terms, then you may not access the service.</p>

                        <h3 className="font-semibold text-xl">2. User Accounts</h3>
                        <p>When you create an account with us, you must provide us with information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our service.</p>

                        <h3 className="font-semibold text-xl">3. Rules of Conduct</h3>
                        <p>You agree not to use the service for any purpose that is illegal or prohibited by these Terms. You are responsible for all of your activity in connection with the service. Any fraudulent, abusive, or otherwise illegal activity may be grounds for termination of your right to access or use the service.</p>
                        
                        <h3 className="font-semibold text-xl">4. Fair Play</h3>
                        <p>Switching browser tabs, using external help, or employing any form of cheating during a quiz will result in immediate disqualification. Entry fees for disqualified games are non-refundable.</p>

                        <h3 className="font-semibold text-xl">5. Intellectual Property</h3>
                        <p>The service and its original content, features, and functionality are and will remain the exclusive property of QuizWhiz Naija and its licensors.</p>

                        <h3 className="font-semibold text-xl">6. Termination</h3>
                        <p>We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>
                        
                        <h3 className="font-semibold text-xl">7. Governing Law</h3>
                        <p>These Terms shall be governed and construed in accordance with the laws of the Federal Republic of Nigeria, without regard to its conflict of law provisions.</p>
                    </CardContent>
                </Card>
            </div>
        </main>

        <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
            <p className="text-xs text-muted-foreground">&copy; 2024 QuizWhiz Naija. All rights reserved.</p>
            <nav className="sm:ml-auto flex gap-4 sm:gap-6">
            <Link href="/terms" className="text-xs hover:underline underline-offset-4">
                Terms of Service
            </Link>
            <Link href="/privacy" className="text-xs hover:underline underline-offset-4">
                Privacy
            </Link>
            </nav>
        </footer>
    </div>
  );
}

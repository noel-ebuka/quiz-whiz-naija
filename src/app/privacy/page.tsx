
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPolicyPage() {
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
                        <CardTitle className="text-3xl font-headline">Privacy Policy</CardTitle>
                        <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
                    </CardHeader>
                    <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                        <p>Welcome to QuizWhiz Naija. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services.</p>
                        
                        <h3 className="font-semibold text-xl">1. Information We Collect</h3>
                        <p>We may collect personal information such as your name, email address, and payment information when you register an account, participate in a quiz, or deposit funds.</p>

                        <h3 className="font-semibold text-xl">2. How We Use Your Information</h3>
                        <p>We use the information we collect to operate and maintain our platform, process transactions, manage your account, and communicate with you about quizzes and promotions.</p>

                        <h3 className="font-semibold text-xl">3. Information Sharing</h3>
                        <p>We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. This does not include trusted third parties who assist us in operating our website or servicing you, so long as those parties agree to keep this information confidential.</p>

                        <h3 className="font-semibold text-xl">4. Data Security</h3>
                        <p>We implement a variety of security measures to maintain the safety of your personal information. Your personal information is contained behind secured networks and is only accessible by a limited number of persons who have special access rights to such systems.</p>

                        <h3 className="font-semibold text-xl">5. Your Consent</h3>
                        <p>By using our site, you consent to our website's privacy policy.</p>

                        <h3 className="font-semibold text-xl">6. Changes to our Privacy Policy</h3>
                        <p>If we decide to change our privacy policy, we will post those changes on this page.</p>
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

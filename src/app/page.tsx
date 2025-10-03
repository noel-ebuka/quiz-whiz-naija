
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Award, BrainCircuit, Users, Wallet } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { featuredQuizzes, platformStats } from '@/lib/placeholder-data';
import { Icons } from '@/components/icons';

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-1');

  const howItWorksSteps = [
    {
      icon: <Wallet className="h-10 w-10 text-primary" />,
      title: 'Fund Your Wallet',
      description: 'Easily deposit funds via manual bank transfer. Your wallet is credited after quick admin verification.',
    },
    {
      icon: <BrainCircuit className="h-10 w-10 text-primary" />,
      title: 'Join a Quiz',
      description: 'Browse upcoming quizzes. Pay the entry fee from your wallet to secure your spot before time runs out.',
    },
    {
      icon: <Award className="h-10 w-10 text-primary" />,
      title: 'Win Big',
      description: 'Compete in real-time, answer questions, and climb the leaderboard to win your share of the prize pool.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-card/80 backdrop-blur-sm sticky top-0 z-50">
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

      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              {heroImage && (
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  data-ai-hint={heroImage.imageHint}
                  width={600}
                  height={400}
                  className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square"
                />
              )}
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                    Test Your Knowledge. Win Real Cash.
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Join Nigeria's most exciting quiz platform. Compete, learn, and earn from a variety of challenging quizzes.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Link href="/register">
                    <Button size="lg">Get Started</Button>
                  </Link>
                  <Link href="#featured-quizzes">
                    <Button variant="outline" size="lg">
                      Explore Quizzes
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32 bg-card">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">How It Works</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  A simple and secure process to get you from registration to winning in minutes.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-12 py-12 lg:grid-cols-3 lg:gap-12">
              {howItWorksSteps.map((step, index) => (
                <div key={index} className="grid gap-4 text-center">
                  <div className="flex justify-center items-center">{step.icon}</div>
                  <h3 className="text-xl font-bold">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="featured-quizzes" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-center mb-12">
              Featured Quizzes
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredQuizzes.map((quiz) => (
                <Card key={quiz.id} className="transform hover:scale-105 transition-transform duration-300">
                  <CardHeader>
                    <CardTitle>{quiz.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">{quiz.description}</p>
                    <div className="flex justify-between items-center text-sm font-medium">
                      <span>Entry: ₦{(quiz.entryFee).toLocaleString()}</span>
                      <span className="text-primary">Prize: ₦{(quiz.prizePool).toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-12">
              <Link href="/register">
                <Button size="lg">View All Quizzes</Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-card">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight font-headline">
                Join Thousands of Brainiacs
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Our platform is growing every day. See our impact at a glance.
              </p>
            </div>
            <div className="mx-auto w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8 py-12">
              <div className="flex flex-col items-center justify-center space-y-2">
                <Users className="h-10 w-10 text-primary" />
                <p className="text-4xl font-bold">{(platformStats.totalUsers).toLocaleString()}+</p>
                <p className="text-muted-foreground">Registered Users</p>
              </div>
              <div className="flex flex-col items-center justify-center space-y-2">
                <Award className="h-10 w-10 text-primary" />
                <p className="text-4xl font-bold">₦{(platformStats.totalWinnings).toLocaleString()}</p>
                <p className="text-muted-foreground">Total Winnings Paid Out</p>
              </div>
              <div className="flex flex-col items-center justify-center space-y-2">
                <BrainCircuit className="h-10 w-10 text-primary" />
                <p className="text-4xl font-bold">{(platformStats.quizzesPlayed).toLocaleString()}+</p>
                <p className="text-muted-foreground">Quizzes Played</p>
              </div>
            </div>
          </div>
        </section>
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

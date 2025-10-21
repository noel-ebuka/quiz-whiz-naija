
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { allUsers, loadData, allPosts, saveData, allQuizzes, type Quiz, userNotifications } from '@/lib/data-manager';
import { ThumbsUp, MessageSquare, Share2, ArrowRight, Users, Download, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import * as React from 'react';
import { useEffect, useState, useRef, useCallback } from 'react';
import type { User, Post, Comment } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow, isAfter } from 'date-fns';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import * as htmlToImage from 'html-to-image';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import useEmblaCarousel, { type EmblaCarouselType } from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


function CreatePost({ user, onPostCreated }: { user: User, onPostCreated: (post: Post) => void }) {
    const [content, setContent] = useState('');
    const { toast } = useToast();

    const handlePost = () => {
        if (content.trim().length === 0) {
            toast({
                variant: 'destructive',
                title: "Can't post empty message",
                description: 'Please write something before posting.',
            });
            return;
        }

        const newPost: Post = {
            id: `post-${Date.now()}`,
            userId: user.id,
            username: user.username,
            userAvatar: `https://avatar.vercel.sh/${user.username}.png`,
            content: content.trim(),
            createdAt: new Date().toISOString(),
            likes: [],
            comments: [],
            views: 0,
            shares: 0,
        };
        
        allPosts.unshift(newPost);
        saveData();
        onPostCreated(newPost);
        setContent('');

        toast({
            title: 'Post Successful!',
            description: 'Your post is now live on the feed.',
        });
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex gap-4">
                    <Avatar>
                        <AvatarImage src={`https://avatar.vercel.sh/${user.username}.png`} alt={`@${user.username}`} />
                        <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <Textarea 
                        placeholder={`What's on your mind, ${user.username}?`}
                        className="flex-1 text-base border-none focus-visible:ring-0"
                        rows={2}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    />
                </div>
            </CardHeader>
            <CardFooter className="justify-end">
                <Button onClick={handlePost} className="w-full">Post</Button>
            </CardFooter>
        </Card>
    );
}

function PostCard({ post, currentUser, onPostUpdate }: { post: Post, currentUser: User, onPostUpdate: (post: Post) => void }) {
    const [showComments, setShowComments] = useState(false);

    const handleLike = () => {
        const postIndex = allPosts.findIndex(p => p.id === post.id);
        if(postIndex > -1) {
            const currentPost = allPosts[postIndex];
            const userLikeIndex = currentPost.likes.indexOf(currentUser.id);

            if(userLikeIndex > -1) {
                currentPost.likes.splice(userLikeIndex, 1);
            } else {
                currentPost.likes.push(currentUser.id);
                if (post.userId !== currentUser.id) {
                    userNotifications.unshift({
                        id: `notif-like-${post.id}-${currentUser.id}-${Date.now()}`,
                        userId: post.userId,
                        title: `${currentUser.username} liked your post`,
                        message: `"${currentPost.content.substring(0, 30)}..."`,
                        read: false,
                        createdAt: new Date().toISOString(),
                    });
                }
            }
            allPosts[postIndex] = currentPost;
            saveData();
            onPostUpdate(currentPost);
        }
    }

    const handleShare = () => {
        const postIndex = allPosts.findIndex(p => p.id === post.id);
        if(postIndex > -1) {
            const currentPost = allPosts[postIndex];
            currentPost.shares = (currentPost.shares || 0) + 1;

            if (post.userId !== currentUser.id) {
                 userNotifications.unshift({
                    id: `notif-share-${post.id}-${currentUser.id}-${Date.now()}`,
                    userId: post.userId,
                    title: `${currentUser.username} shared your post`,
                    message: `Your post "${currentPost.content.substring(0, 30)}..." was shared.`,
                    read: false,
                    createdAt: new Date().toISOString(),
                });
            }

            allPosts[postIndex] = currentPost;
            saveData();
            onPostUpdate(currentPost);
        }
    }
    
    const handleCommentCreated = (newComment: Comment) => {
        const postIndex = allPosts.findIndex(p => p.id === post.id);
        if(postIndex > -1) {
            const currentPost = allPosts[postIndex];
            currentPost.comments.push(newComment);

            if (post.userId !== currentUser.id) {
                 userNotifications.unshift({
                    id: `notif-comment-${post.id}-${currentUser.id}-${Date.now()}`,
                    userId: post.userId,
                    title: `${currentUser.username} commented on your post`,
                    message: `"${newComment.content.substring(0, 30)}..."`,
                    read: false,
                    createdAt: new Date().toISOString(),
                });
            }

            allPosts[postIndex] = currentPost;
            saveData();
            onPostUpdate(currentPost);
        }
    }
    
    const hasLiked = post.likes.includes(currentUser.id);

    return (
        <Card>
            <CardHeader className="flex flex-row items-center gap-4">
                 <Avatar>
                    <AvatarImage src={post.userAvatar} alt={`@${post.username}`} />
                    <AvatarFallback>{post.username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                    <CardTitle className="text-base">{post.username}</CardTitle>
                    <CardDescription>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</CardDescription>
                </div>
            </CardHeader>
            <CardContent>
                <p className="whitespace-pre-wrap">{post.content}</p>
            </CardContent>
            <CardFooter className="flex flex-col items-start p-0">
                <div className="flex justify-between w-full px-6 py-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <ThumbsUp className="h-4 w-4 text-primary"/>
                        {post.likes.length}
                    </div>
                    <div className="flex items-center gap-2">
                        <span>{post.comments.length} comments</span>
                        <span>{post.shares || 0} shares</span>
                         <span>{post.views || 1} views</span>
                    </div>
                </div>
                <Separator />
                <div className="grid grid-cols-3 w-full p-1">
                     <Button variant="ghost" className={`w-full ${hasLiked ? 'text-primary' : ''}`} onClick={handleLike}>
                        <ThumbsUp className={`mr-2 h-4 w-4 ${hasLiked ? 'fill-current' : ''}`} />
                        Like
                    </Button>
                     <Button variant="ghost" className="w-full" onClick={() => setShowComments(s => !s)}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Comment
                    </Button>
                    <SharePostDialog post={post} onShare={handleShare}>
                        <Button variant="ghost" className="w-full">
                            <Share2 className="mr-2 h-4 w-4" />
                            Share
                        </Button>
                    </SharePostDialog>
                </div>
            </CardFooter>
            {showComments && (
                <div className="p-4 border-t">
                    <CommentSection post={post} currentUser={currentUser} onCommentCreated={handleCommentCreated}/>
                </div>
            )}
        </Card>
    );
}

function CommentSection({ post, currentUser, onCommentCreated }: { post: Post, currentUser: User, onCommentCreated: (comment: Comment) => void }) {
    const [comment, setComment] = useState('');

    const handlePostComment = () => {
        if(comment.trim() === '') return;
        const newComment: Comment = {
            id: `comment-${Date.now()}`,
            userId: currentUser.id,
            username: currentUser.username,
            userAvatar: `https://avatar.vercel.sh/${currentUser.username}.png`,
            content: comment.trim(),
            createdAt: new Date().toISOString(),
        };
        onCommentCreated(newComment);
        setComment('');
    }

    return (
        <div className="space-y-4">
            <h4 className="text-sm font-semibold">Comments</h4>
            <div className="flex gap-4">
                 <Avatar>
                    <AvatarImage src={`https://avatar.vercel.sh/${currentUser.username}.png`} alt={`@${currentUser.username}`} />
                    <AvatarFallback>{currentUser.username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                    <Textarea 
                        placeholder="Write a comment..."
                        rows={2}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                    <Button size="sm" onClick={handlePostComment}>Post Comment</Button>
                </div>
            </div>
            <Separator />
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                {post.comments.sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()).map(c => (
                    <div key={c.id} className="flex gap-3">
                         <Avatar className="h-8 w-8">
                            <AvatarImage src={c.userAvatar} alt={`@${c.username}`} />
                            <AvatarFallback>{c.username.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 bg-muted p-3 rounded-lg">
                            <div className="flex justify-between items-center">
                                <p className="font-semibold text-sm">{c.username}</p>
                                <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</p>
                            </div>
                            <p className="text-sm">{c.content}</p>
                        </div>
                    </div>
                ))}
                {post.comments.length === 0 && <p className="text-xs text-muted-foreground text-center">No comments yet.</p>}
            </div>
        </div>
    )
}

interface SharePostDialogProps {
    post: Post;
    children: React.ReactNode;
    onShare: () => void;
}

function SharePostDialog({ post, children, onShare }: SharePostDialogProps) {
    const { toast } = useToast();
    const cardRef = useRef<HTMLDivElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);
    const [open, setOpen] = useState(false);

    const handleDownload = useCallback(() => {
        if (!cardRef.current) return;
        setIsDownloading(true);
        htmlToImage.toPng(cardRef.current, { cacheBust: true, pixelRatio: 2, fetchRequestInit: { mode: 'cors' } })
            .then((dataUrl) => {
                const link = document.createElement('a');
                link.download = `quizwhiz-post-${post.username}-${post.id}.png`;
                link.href = dataUrl;
                link.click();
                onShare();
                setOpen(false);
                toast({ title: "Image downloaded!", description: "Your shareable post has been saved." });
            })
            .catch((err) => {
                console.error('Failed to generate image', err);
                toast({ variant: 'destructive', title: 'Download Failed', description: 'Could not generate the image.' });
            })
            .finally(() => {
                setIsDownloading(false);
            });
    }, [cardRef, post, toast, onShare]);
    

    return (
        <>
            <div className="fixed -left-[9999px] top-0">
                <SharePostCard ref={cardRef} post={post} />
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>{children}</DialogTrigger>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Share Post</DialogTitle>
                        <DialogDescription>
                            Download this image and share it with your friends on social media.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <div className="border rounded-lg overflow-hidden">
                            <SharePostCard post={post}/>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button className="w-full" onClick={handleDownload} disabled={isDownloading}>
                            {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                            Download Image
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

interface SharePostCardProps {
    post: Post;
}

const SharePostCard = React.forwardRef<HTMLDivElement, SharePostCardProps>(
  ({ post }, ref) => {

    return (
      <div 
        ref={ref} 
        className="w-[420px] bg-gradient-to-br from-card to-muted p-6 flex flex-col font-sans border"
      >
        <div className="flex items-center gap-3 z-10 pb-4">
            <Icons.logo className="h-8 w-8 text-primary" />
            <h1 className="text-xl font-bold tracking-wider text-foreground">QuizWhiz</h1>
        </div>
        
        <div className="flex-grow flex flex-col justify-center space-y-4 z-10 bg-background p-4 rounded-lg shadow-inner">
             <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12 border-2 border-primary">
                    <AvatarImage src={post.userAvatar || undefined} />
                    <AvatarFallback>{post.username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-bold text-lg">{post.username}</p>
                    <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</p>
                </div>
            </div>
            <p className="text-base text-foreground whitespace-pre-wrap line-clamp-6">{post.content}</p>
        </div>

        <div className="flex justify-between items-center z-10 pt-4 text-xs text-muted-foreground">
            <p>Join the conversation at quizwhiz.app</p>
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-1"><ThumbsUp className="h-4 w-4" /> {post.likes.length}</div>
                <div className="flex items-center gap-1"><MessageSquare className="h-4 w-4" /> {post.comments.length}</div>
            </div>
        </div>
      </div>
    );
  }
);
SharePostCard.displayName = 'SharePostCard';


function QuizCard({ quiz }: { quiz: Quiz }) {
    const participantProgress = quiz.participantLimit !== 'Unlimited' ? (quiz.participants / quiz.participantLimit) * 100 : 0;
    
    const categoryColors: { [key:string]: string } = {
        'History': 'bg-orange-100 text-orange-800',
        'Music': 'bg-purple-100 text-purple-800',
        'Technology': 'bg-blue-100 text-blue-800',
        'Sports': 'bg-green-100 text-green-800',
        'Entertainment': 'bg-pink-100 text-pink-800',
        'Science': 'bg-indigo-100 text-indigo-800',
        'Nature': 'bg-teal-100 text-teal-800'
    };
    
    return (
        <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group hover:scale-105">
             <Link href={`/dashboard/quizzes/${quiz.id}`} className="h-full">
                <div className="bg-card rounded-lg h-full flex flex-col">
                    <CardHeader>
                        <span className={cn("px-3 py-1 self-start rounded-full text-xs font-semibold", categoryColors[quiz.category] || 'bg-gray-100 text-gray-800')}>
                            {quiz.category}
                        </span>
                        <CardTitle className="font-headline text-xl pt-2">{quiz.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                        <div className="space-y-3">
                             <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Prize Pool</span>
                                <span className="font-semibold text-primary">
                                    ₦{quiz.prizePool.toLocaleString()}
                                </span>
                            </div>
                        </div>
                       {quiz.participantLimit !== 'Unlimited' && (
                         <div>
                            <div className="flex justify-between text-sm mb-1 text-muted-foreground">
                                <span className='flex items-center gap-1'><Users size={14} /> Participants</span>
                                <span>{quiz.participants}/{quiz.participantLimit}</span>
                            </div>
                            <Progress value={participantProgress} className="h-2" />
                        </div>
                    )}
                    </CardContent>
                    <CardFooter>
                        <Button
                            className="w-full"
                            variant={quiz.status === 'LIVE' ? 'default' : 'outline'}
                            disabled={quiz.status !== 'REGISTRATION_OPEN' && quiz.status !== 'LIVE'}
                        >
                            {quiz.status === 'LIVE' ? 'Play Now' : 'Join Now'}
                            {(quiz.status === 'REGISTRATION_OPEN' || quiz.status === 'LIVE') && <ArrowRight className="ml-2 h-4 w-4" />}
                        </Button>
                    </CardFooter>
                </div>
            </Link>
        </div>
    );
}

const QuizCarousel = ({ quizzes }: { quizzes: Quiz[] }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false }, [Autoplay({ playOnInit: true, delay: 5000, stopOnInteraction: true, stopOnMouseEnter: true })]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollTo = useCallback((index: number) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  const onSelect = useCallback((emblaApi: EmblaCarouselType) => {
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect(emblaApi);
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on('select', onSelect);
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  if (quizzes.length === 0) {
      return (
          <Card className="flex items-center justify-center p-12">
              <CardDescription>No quizzes available in this category right now.</CardDescription>
          </Card>
      )
  }

  return (
    <div className="relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-4">
          {quizzes.map((quiz) => (
            <div key={quiz.id} className="pl-4 basis-full md:basis-1/2 lg:basis-1/3">
              <QuizCard quiz={quiz} />
            </div>
          ))}
        </div>
      </div>
       {quizzes.length > 3 && (
         <>
            <Button
                variant="outline"
                size="icon"
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 rounded-full h-10 w-10 shadow-md z-10"
                onClick={scrollPrev}
            >
                <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
                variant="outline"
                size="icon"
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 rounded-full h-10 w-10 shadow-md z-10"
                onClick={scrollNext}
            >
                <ChevronRight className="h-5 w-5" />
            </Button>

            <div className="flex justify-center space-x-2 mt-6">
                {scrollSnaps.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => scrollTo(index)}
                        className={cn(
                            'w-2 h-2 rounded-full transition-all',
                            index === selectedIndex ? 'bg-primary w-6' : 'bg-muted-foreground/50 hover:bg-muted-foreground'
                        )}
                    />
                ))}
            </div>
        </>
      )}
    </div>
  );
};


export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [quizzes, setQuizzes] = useState<{
    live: Quiz[];
    upcoming: Quiz[];
  }>({ live: [], upcoming: [] });
  
  useEffect(() => {
    loadData();
    const now = new Date();
    let dataWasChanged = false;
    allQuizzes.forEach(quiz => {
        if (quiz.status === 'LIVE') {
            const quizStartTime = new Date(quiz.quizStart);
            const quizEndTime = new Date(quizStartTime.getTime() + quiz.durationMinutes * 60000);
            if (isAfter(now, quizEndTime)) {
                quiz.status = 'COMPLETED';
                dataWasChanged = true;
            }
        }
    });

    if (dataWasChanged) {
        saveData();
    }

    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      setUser(allUsers.find(u => u.id === userId) || null);
    }
    const postsWithViews = allPosts.map(p => ({...p, views: (p.views || 0) + 1 }));
    setPosts(postsWithViews.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    
    const liveQuizzes = allQuizzes.filter(q => q.status === 'LIVE');
    const upcomingQuizzes = allQuizzes.filter(q => q.status === 'REGISTRATION_OPEN' || q.status === 'REGISTRATION_CLOSED');
    setQuizzes({ live: liveQuizzes, upcoming: upcomingQuizzes });

  }, []);

  const handlePostCreated = (newPost: Post) => {
    setPosts(prevPosts => [newPost, ...prevPosts]);
  }

  const handlePostUpdate = (updatedPost: Post) => {
    setPosts(prevPosts => {
      const index = prevPosts.findIndex(p => p.id === updatedPost.id);
      if (index > -1) {
        const newPosts = [...prevPosts];
        newPosts[index] = updatedPost;
        return newPosts;
      }
      return prevPosts;
    });
  };

  if (!user) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>
  }

  return (
    <div className="space-y-8">
        <section>
             <Tabs defaultValue="live" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto">
                    <TabsTrigger value="live">🎯 Live Quizzes</TabsTrigger>
                    <TabsTrigger value="upcoming">⏰ Upcoming Quizzes</TabsTrigger>
                </TabsList>
                <TabsContent value="live" className="mt-6">
                    <QuizCarousel quizzes={quizzes.live} />
                </TabsContent>
                <TabsContent value="upcoming" className="mt-6">
                    <QuizCarousel quizzes={quizzes.upcoming} />
                </TabsContent>
            </Tabs>
        </section>

        <section className="space-y-6 max-w-xl mx-auto">
            <CreatePost user={user} onPostCreated={handlePostCreated}/>
            {posts.map(post => (
                <PostCard key={post.id} post={post} currentUser={user} onPostUpdate={handlePostUpdate} />
            ))}
        </section>
    </div>
  );
}

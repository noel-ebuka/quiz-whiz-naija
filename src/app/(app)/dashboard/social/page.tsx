
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { allQuizzes, allUsers, loadData, allPosts, saveData } from '@/lib/data-manager';
import { ArrowRight, Trophy, ThumbsUp } from 'lucide-react';
import Link from 'next/link';
import { Countdown } from '@/components/countdown';
import { useEffect, useState } from 'react';
import type { User, Post } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

export default function SocialPage() {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  
  useEffect(() => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      setUser(allUsers.find(u => u.id === userId) || null);
    }
    setPosts([...allPosts].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }, []);

  const handlePostCreated = (newPost: Post) => {
    setPosts(prevPosts => [newPost, ...prevPosts]);
  }

  const handleLike = (postId: string) => {
    if (!user) return;
    const postIndex = allPosts.findIndex(p => p.id === postId);
    if(postIndex > -1) {
        const post = allPosts[postIndex];
        const userLikeIndex = post.likes.indexOf(user.id);

        if(userLikeIndex > -1) {
            post.likes.splice(userLikeIndex, 1);
        } else {
            post.likes.push(user.id);
        }
        allPosts[postIndex] = post;
        saveData();
        setPosts([...allPosts].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    }
  }

  if (!user) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
        <CreatePost user={user} onPostCreated={handlePostCreated}/>
        {posts.map(post => (
            <Card key={post.id}>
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
                <CardFooter className="border-t pt-4">
                    <Button variant="ghost" size="sm" onClick={() => handleLike(post.id)}>
                        <ThumbsUp className={`mr-2 h-4 w-4 ${post.likes.includes(user.id) ? 'text-primary fill-current' : ''}`} />
                        {post.likes.length > 0 && <span>{post.likes.length}</span>}
                        <span className="sr-only">Like</span>
                    </Button>
                </CardFooter>
            </Card>
        ))}
    </div>
  );
}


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
                <CardTitle className="text-lg">Create Post</CardTitle>
                <CardDescription>Share your thoughts, wins, or ask a question.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex gap-4">
                    <Avatar>
                        <AvatarImage src={`https://avatar.vercel.sh/${user.username}.png`} alt={`@${user.username}`} />
                        <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <Textarea 
                        placeholder={`What's on your mind, ${user.username}?`}
                        className="flex-1"
                        rows={3}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    />
                </div>
            </CardContent>
            <CardFooter className="justify-end">
                <Button onClick={handlePost}>Post</Button>
            </CardFooter>
        </Card>
    );
}

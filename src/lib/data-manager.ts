

'use client';

import { allUsers as initialUsers, allQuizzes as initialQuizzes, userTransactions as initialUserTransactions, pendingTransactions as initialPendingTransactions, userNotifications as initialUserNotifications, userMessages as initialUserMessages, platformStats as initialPlatformStats, quizQuestions as initialQuizQuestions, leaderboardEntries as initialLeaderboardEntries, allPosts as initialAllPosts } from '@/lib/placeholder-data';
import type { User, Quiz, Transaction, Notification, Message, Question, LeaderboardEntry, Post } from './types';
import { SecurityGenerators } from './security';

let allUsers: User[] = [];
let allQuizzes: Quiz[] = [];
let userTransactions: Transaction[] = [];
let pendingTransactions: Transaction[] = [];
let userNotifications: Notification[] = [];
let userMessages: Message[] = [];
let quizQuestions: Question[] = [];
let leaderboardEntries: LeaderboardEntry[] = [];
let allPosts: Post[] = [];
let platformStats = {...initialPlatformStats};

const isBrowser = typeof window !== 'undefined';
let isDataLoaded = false;

function loadData() {
    if (!isBrowser || isDataLoaded) return;
    try {
        const storedUsers = localStorage.getItem('allUsers');
        let loadedUsers: User[] = storedUsers ? JSON.parse(storedUsers) : [...initialUsers];
        // Ensure all users have an account ID and reset their PINs
        allUsers = loadedUsers.map(user => {
            const { transferPin, pinAttempts, pinLockedUntil, ...restOfUser } = user;
            return {
                ...restOfUser,
                accountId: user.accountId || SecurityGenerators.generateSecureAccountId(user.id),
            };
        });


        const storedQuizzes = localStorage.getItem('allQuizzes');
        allQuizzes = storedQuizzes ? JSON.parse(storedQuizzes) : [...initialQuizzes];

        const storedUserTransactions = localStorage.getItem('userTransactions');
        userTransactions = storedUserTransactions ? JSON.parse(storedUserTransactions) : [...initialUserTransactions];
        
        const storedPendingTransactions = localStorage.getItem('pendingTransactions');
        pendingTransactions = storedPendingTransactions ? JSON.parse(storedPendingTransactions) : [...initialPendingTransactions];

        const storedUserNotifications = localStorage.getItem('userNotifications');
        userNotifications = storedUserNotifications ? JSON.parse(storedUserNotifications) : [...initialUserNotifications];

        const storedUserMessages = localStorage.getItem('userMessages');
        userMessages = storedUserMessages ? JSON.parse(storedUserMessages) : [...initialUserMessages];
        
        const storedPlatformStats = localStorage.getItem('platformStats');
        platformStats = storedPlatformStats ? JSON.parse(storedPlatformStats) : {...initialPlatformStats};

        const storedQuizQuestions = localStorage.getItem('quizQuestions');
        quizQuestions = storedQuizQuestions ? JSON.parse(storedQuizQuestions) : [...initialQuizQuestions];
        
        const storedLeaderboardEntries = localStorage.getItem('leaderboardEntries');
        leaderboardEntries = storedLeaderboardEntries ? JSON.parse(storedLeaderboardEntries) : [...initialLeaderboardEntries];

        const storedPosts = localStorage.getItem('allPosts');
        const loadedPosts = storedPosts ? JSON.parse(storedPosts) : [...initialAllPosts];
        // Ensure all posts have a comments array
        allPosts = loadedPosts.map((post: Post) => ({
            ...post,
            comments: post.comments || []
        }));

        isDataLoaded = true;
    } catch (error) {
        console.error("Failed to load data from localStorage", error);
        allUsers = [...initialUsers].map(user => {
             const { transferPin, pinAttempts, pinLockedUntil, ...restOfUser } = user;
            return {
                ...restOfUser,
                accountId: user.accountId || SecurityGenerators.generateSecureAccountId(user.id),
            };
        });
        allQuizzes = [...initialQuizzes];
        userTransactions = [...initialUserTransactions];
        pendingTransactions = [...initialPendingTransactions];
        userNotifications = [...initialUserNotifications];
        userMessages = [...initialUserMessages];
        quizQuestions = [...initialQuizQuestions];
        leaderboardEntries = [...initialLeaderboardEntries];
        allPosts = [...initialAllPosts].map(p => ({...p, comments: p.comments || []}));
        platformStats = {...initialPlatformStats};
    }
}

function saveData() {
    if (!isBrowser) return;
    try {
        localStorage.setItem('allUsers', JSON.stringify(allUsers));
        localStorage.setItem('allQuizzes', JSON.stringify(allQuizzes));
        localStorage.setItem('userTransactions', JSON.stringify(userTransactions));
        localStorage.setItem('pendingTransactions', JSON.stringify(pendingTransactions));
        localStorage.setItem('userNotifications', JSON.stringify(userNotifications));
        localStorage.setItem('userMessages', JSON.stringify(userMessages));
        localStorage.setItem('quizQuestions', JSON.stringify(quizQuestions));
        localStorage.setItem('platformStats', JSON.stringify(platformStats));
        localStorage.setItem('leaderboardEntries', JSON.stringify(leaderboardEntries));
        localStorage.setItem('allPosts', JSON.stringify(allPosts));
    } catch (error) {
        console.error("Failed to save data to localStorage", error);
    }
}

// Initial load
loadData();


// Export managed data and a function to save it
export {
    allUsers,
    allQuizzes,
    userTransactions,
    pendingTransactions,
    userNotifications,
    userMessages,
    quizQuestions,
    leaderboardEntries,
    platformStats,
    allPosts,
    saveData,
    loadData
};



import type { User, Quiz, Transaction, Notification, Message, Question, LeaderboardEntry, Post } from './types';
import { endOfWeek, add } from 'date-fns';

const getNextSunday = () => endOfWeek(new Date(), { weekStartsOn: 1 });

export const platformStats = {
  totalUsers: 0,
  totalWinnings: 0,
  quizzesPlayed: 0,
};

export const mockUser: User = {
  id: 'user-1',
  username: 'john_doe',
  name: 'John Doe',
  email: 'john.doe@example.com',
  password_hash: 'password',
  balance: 10000,
  totalWinnings: 25000,
  totalScore: 7500,
  accountStatus: 'Active',
  createdAt: new Date('2023-01-15T09:30:00Z').toISOString(),
  lastLogin: new Date().toISOString(),
  isAdmin: false,
  accountId: 'AB123CD456',
  transferPin: '$2b$12$dummyhashforjohndoe', // Placeholder for hashed PIN
  pinAttempts: 0,
  lifelines: {
    fiftyFifty: {
      count: 5,
      resetsOn: getNextSunday().toISOString(),
    }
  }
};

export const mockAdminUser: User = {
  id: 'admin-1',
  username: 'admin_user',
  name: 'Admin User',
  email: 'admin@quizwhiz.com',
  password_hash: 'password',
  balance: 0,
  totalWinnings: 0,
  accountStatus: 'Active',
  createdAt: new Date('2023-01-10T09:30:00Z').toISOString(),
  lastLogin: new Date().toISOString(),
  isAdmin: true,
  accountId: 'AD654CB321',
};

export const featuredQuizzes: Omit<Quiz, 'participants' | 'createdBy' | 'status'>[] = [];

export const allQuizzes: Quiz[] = [
    {
        id: 'quiz-1721919313206',
        title: 'Wild Wonders: Are You a True Animal Kingdom Expert?',
        description: 'From the depths of the ocean to the highest mountain peaks, the animal kingdom is full of fascinating creatures. This quiz will test your knowledge on everything from animal habitats and diets to unique behaviors and classifications. Are you ready to prove you\'re a wildlife whiz? Join now and compete for the grand prize!',
        category: 'Nature',
        entryFee: 100,
        prizePool: 10000,
        participantLimit: 100,
        questionCount: 10,
        durationMinutes: 120,
        entryStart: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        entryEnd: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        quizStart: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        timePerQuestion: 15,
        lateEntryAllowed: true,
        lateEntryFeeMultiplier: 1.3,
        lateEntryWindowMinutes: 84,
        retakeFee: 200,
        status: 'REGISTRATION_OPEN',
        createdBy: 'admin-1',
        participants: 25,
    },
];

export let userTransactions: Transaction[] = [];

export let allUsers: User[] = [
  { ...mockUser, balance: 10000, totalWinnings: 25000, totalScore: 7500 },
  { ...mockAdminUser, balance: 0, totalWinnings: 0, totalScore: 0 },
  {
    id: 'user-2',
    username: 'jane_smith',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    password_hash: 'password',
    whatsappNumber: '+2348012345670',
    balance: 5000,
    totalWinnings: 12000,
    totalScore: 11200,
    accountStatus: 'Active',
    createdAt: new Date('2023-03-20T11:00:00Z').toISOString(),
    lastLogin: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    isAdmin: false,
    accountId: 'EF789GH012',
    transferPin: '$2b$12$dummyhashforjanesmith',
    lifelines: {
        fiftyFifty: {
            count: 2,
            resetsOn: getNextSunday().toISOString(),
        }
    }
  },
  {
    id: 'user-3',
    username: 'chinedu_okoro',
    name: 'Chinedu Okoro',
    email: 'chinedu.okoro@example.com',
    password_hash: 'password',
    whatsappNumber: '+2348012345671',
    balance: 2500,
    totalWinnings: 0,
    totalScore: 500,
    accountStatus: 'Inactive',
    createdAt: new Date('2023-05-10T14:00:00Z').toISOString(),
    lastLogin: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    isAdmin: false,
    accountId: 'IJ345KL678',
  },
  {
    id: 'user-4',
    username: 'cnoel',
    name: 'Chris Noel',
    email: 'cnoel7177@gmail.com',
    password_hash: 'password',
    whatsappNumber: '+2348012345672',
    balance: 50000,
    totalWinnings: 150000,
    totalScore: 98000,
    accountStatus: 'Active',
    createdAt: new Date('2023-08-01T10:00:00Z').toISOString(),
    lastLogin: new Date().toISOString(),
    isAdmin: true,
    accountId: 'MN901OP234',
    transferPin: '$2b$12$dummyhashforcnoel',
  },
];

export let pendingTransactions: Transaction[] = [];

export const quizQuestions: Question[] = [];

export let userNotifications: Notification[] = [];

export let userMessages: Message[] = [];

export let leaderboardEntries: LeaderboardEntry[] = [];

export let allPosts: Post[] = [
    {
        id: 'post-1',
        userId: 'user-2',
        username: 'jane_smith',
        userAvatar: 'https://avatar.vercel.sh/jane_smith.png',
        content: 'Just aced the Nigerian History quiz! Who knew I remembered so much from secondary school? ₦5,000 richer!',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        likes: ['user-1', 'user-3'],
        comments: [
            {
                id: 'comment-1-1',
                userId: 'user-1',
                username: 'john_doe',
                userAvatar: 'https://avatar.vercel.sh/john_doe.png',
                content: 'Congrats! I need to try that one.',
                createdAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
            }
        ],
        views: 153,
        shares: 2,
    },
    {
        id: 'post-2',
        userId: 'user-4',
        username: 'cnoel',
        userAvatar: 'https://avatar.vercel.sh/cnoel.png',
        content: 'The "Afrobeats Legends" quiz was tough but so much fun. Can\'t wait for the next one. Any suggestions for a new quiz category?',
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        likes: ['user-2'],
        comments: [],
        views: 88,
        shares: 1,
    },
    {
        id: 'post-3',
        userId: 'user-1',
        username: 'john_doe',
        userAvatar: 'https://avatar.vercel.sh/john_doe.png',
        content: 'Just joined the platform. Looks great! Ready to win some cash. What quiz should I start with?',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        likes: [],
        comments: [],
        views: 45,
        shares: 0,
    }
];



import type { User, Quiz, Transaction, Notification, Message, Question, LeaderboardEntry } from './types';

export const platformStats = {
  totalUsers: 0,
  totalWinnings: 0,
  quizzesPlayed: 0,
};

export const mockUser: User = {
  id: 'user-1',
  username: 'john_doe',
  email: 'john.doe@example.com',
  password_hash: 'password',
  balance: 10000,
  totalWinnings: 25000,
  accountStatus: 'Active',
  createdAt: new Date('2023-01-15T09:30:00Z').toISOString(),
  lastLogin: new Date().toISOString(),
  isAdmin: false,
};

export const mockAdminUser: User = {
  id: 'admin-1',
  username: 'admin_user',
  email: 'admin@quizwhiz.com',
  password_hash: 'password',
  balance: 0,
  totalWinnings: 0,
  accountStatus: 'Active',
  createdAt: new Date('2023-01-10T09:30:00Z').toISOString(),
  lastLogin: new Date().toISOString(),
  isAdmin: true,
};

export const featuredQuizzes: Omit<Quiz, 'participants' | 'createdBy' | 'status'>[] = [];

export const allQuizzes: Quiz[] = [];

export let userTransactions: Transaction[] = [];

export let allUsers: User[] = [
  { ...mockUser, balance: 10000, totalWinnings: 25000 },
  { ...mockAdminUser, balance: 0, totalWinnings: 0 },
  {
    id: 'user-2',
    username: 'jane_smith',
    email: 'jane.smith@example.com',
    password_hash: 'password',
    whatsappNumber: '+2348012345670',
    balance: 5000,
    totalWinnings: 12000,
    accountStatus: 'Active',
    createdAt: new Date('2023-03-20T11:00:00Z').toISOString(),
    lastLogin: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    isAdmin: false,
  },
  {
    id: 'user-3',
    username: 'chinedu_okoro',
    email: 'chinedu.okoro@example.com',
    password_hash: 'password',
    whatsappNumber: '+2348012345671',
    balance: 2500,
    totalWinnings: 0,
    accountStatus: 'Inactive',
    createdAt: new Date('2023-05-10T14:00:00Z').toISOString(),
    lastLogin: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    isAdmin: false,
  },
  {
    id: 'user-4',
    username: 'cnoel',
    email: 'cnoel7177@gmail.com',
    password_hash: 'password',
    whatsappNumber: '+2348012345672',
    balance: 50000,
    totalWinnings: 150000,
    accountStatus: 'Active',
    createdAt: new Date('2023-08-01T10:00:00Z').toISOString(),
    lastLogin: new Date().toISOString(),
    isAdmin: true,
  },
];

export let pendingTransactions: Transaction[] = [];

export const quizQuestions: Question[] = [];

export let userNotifications: Notification[] = [];

export let userMessages: Message[] = [];

export let leaderboardEntries: LeaderboardEntry[] = [];

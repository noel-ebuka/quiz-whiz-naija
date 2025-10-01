
import type { User, Quiz, Transaction, Notification, Message } from './types';

export const platformStats = {
  totalUsers: 0,
  totalWinnings: 0,
  quizzesPlayed: 0,
};

export const mockUser: User = {
  id: 'user-1',
  username: 'john_doe',
  email: 'john.doe@example.com',
  whatsappNumber: '+2348012345678',
  balance: 0,
  totalWinnings: 0,
  accountStatus: 'Active',
  createdAt: new Date('2023-01-15T09:30:00Z').toISOString(),
  lastLogin: new Date().toISOString(),
  isAdmin: true,
};

export const mockAdminUser: User = {
  id: 'admin-1',
  username: 'admin_user',
  email: 'admin@quizwhiz.com',
  whatsappNumber: '+2348012345679',
  balance: 0,
  totalWinnings: 0,
  accountStatus: 'Active',
  createdAt: new Date('2023-01-10T09:30:00Z').toISOString(),
  lastLogin: new Date().toISOString(),
  isAdmin: true,
};

export const featuredQuizzes: Omit<Quiz, 'participants' | 'createdBy' | 'status'>[] = [];

export const allQuizzes: Quiz[] = [];

export const userTransactions: Transaction[] = [];

export const allUsers: User[] = [
  { ...mockUser, balance: 0, totalWinnings: 0 },
  { ...mockAdminUser, balance: 0, totalWinnings: 0 },
  {
    id: 'user-2',
    username: 'jane_smith',
    email: 'jane.smith@example.com',
    whatsappNumber: '+2348012345670',
    balance: 0,
    totalWinnings: 0,
    accountStatus: 'Active',
    createdAt: new Date('2023-03-20T11:00:00Z').toISOString(),
    lastLogin: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    isAdmin: false,
  },
  {
    id: 'user-3',
    username: 'chinedu_okoro',
    email: 'chinedu.okoro@example.com',
    whatsappNumber: '+2348012345671',
    balance: 0,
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
    whatsappNumber: '+2348012345672',
    balance: 0,
    totalWinnings: 0,
    accountStatus: 'Active',
    createdAt: new Date('2023-08-01T10:00:00Z').toISOString(),
    lastLogin: new Date().toISOString(),
    isAdmin: true,
  },
];

export const pendingTransactions: Transaction[] = [];

export const quizQuestions = [];

export const userNotifications: Notification[] = [];

export const userMessages: Message[] = [];

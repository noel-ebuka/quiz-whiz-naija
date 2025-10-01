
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

export const userMessages: Message[] = [
  {
    id: 'msg-1',
    userId: 'user-2',
    username: 'jane_smith',
    userAvatar: `https://avatar.vercel.sh/jane_smith.png`,
    subject: 'Deposit Issue',
    body: 'I made a deposit of ₦2,000 about an hour ago but it has not reflected in my wallet. Please check.',
    isRead: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    replies: [],
  },
  {
    id: 'msg-2',
    userId: 'user-3',
    username: 'chinedu_okoro',
    userAvatar: `https://avatar.vercel.sh/chinedu_okoro.png`,
    subject: 'Question about Quiz Rules',
    body: 'What happens if my internet disconnects during a live quiz? Am I automatically disqualified?',
    isRead: false,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    replies: [
        {
            from: 'admin',
            body: 'Hi Chinedu, thanks for reaching out. Our system has a 60-second grace period for network interruptions. If you reconnect within that time, you can continue the quiz from where you left off. If not, you will unfortunately be disqualified.',
            createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        }
    ]
  },
    {
    id: 'msg-3',
    userId: 'user-1',
    username: 'john_doe',
    userAvatar: `https://avatar.vercel.sh/john_doe.png`,
    subject: 'Withdrawal Request',
    body: 'Hello, I would like to process a withdrawal of my winnings. Please advise on the procedure.',
    isRead: true,
    createdAt: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
    replies: [
         {
            from: 'admin',
            body: 'Hi John, congratulations on your winnings! Please reply with your bank account details and we will process your withdrawal within 24 hours.',
            createdAt: new Date(Date.now() - 27 * 60 * 60 * 1000).toISOString(),
        },
        {
            from: 'user',
            body: 'Thank you! My details are: Bank: GTBank, Account Number: 0123456789, Name: John Doe.',
            createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
        }
    ]
  }
];

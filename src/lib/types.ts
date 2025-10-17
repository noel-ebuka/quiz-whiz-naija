

export type SecurityQuestion = {
    question: string;
    answer: string;
};

export type Lifeline = {
    fiftyFifty: {
        count: number;
        resetsOn: string; // ISO date string
    };
};

export type User = {
  id: string;
  username: string;
  email: string;
  password_hash?: string; // Made optional for prototype
  balance: number;
  isAdmin: boolean;
  createdAt: string;
  whatsappNumber?: string;
  totalWinnings: number; 
  totalScore?: number;
  accountStatus: 'Active' | 'Inactive';
  lastLogin: string;
  securityQuestions?: SecurityQuestion[];
  // P2P Transfer Fields
  accountId: string;
  name?: string;
  transferPin?: string; // Hashed
  pinAttempts?: number;
  pinLockedUntil?: string | null;
  riskScore?: number;
  deviceFingerprint?: string;
  lastSecurityReview?: string;
  lifelines?: Lifeline;
};

export type Quiz = {
  id: string;
  title: string;
  description:string;
  category: string;
  entryFee: number;
  prizePool: number;
  participantLimit: number | 'Unlimited';
  questionCount: number;
  entryStart: string;
  entryEnd: string;
  quizStart: string;
  status: 'DRAFT' | 'REGISTRATION_OPEN' | 'REGISTRATION_CLOSED' | 'LIVE' | 'COMPLETED';
  createdBy: string; // foreign key to Users table
  participants: number; // No longer optional
  timePerQuestion: number;
  lateEntryAllowed: boolean;
  lateEntryFeeMultiplier: number;
  lateEntryWindowMinutes: number;
  retakeFee: number;
  durationMinutes: number;
};


export type Question = {
  id: string;
  quizId: string;
  questionText: string;
  options: { [key: string]: string }; // e.g. { A: 'Option A', B: 'Option B' }
  correctAnswer: string; // e.g. 'A'
  createdAt?: string;
};

export type Transaction = {
  id: string;
  userId: string;
  quizId?: string;
  amount: number;
  transactionHash?: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'TIMEOUT_EXPIRED' | 'REJECTED';
  adminNotes?: string;
  createdAt: string;
  expiresAt?: string;
  processedAt?: string;
  type: 'Deposit' | 'Withdrawal' | 'Entry Fee' | 'Late Entry Fee' | 'Retake Fee' | 'Winnings' | 'P2P Transfer';
  username?: string;
  description?: string;
  withdrawalDetails?: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
  senderId?: string;
  receiverId?: string;
};

export type Participant = {
    id: string;
    userId: string;
    quizId: string;
    joinedAt: string;
    status: 'Registered' | 'Playing' | 'Completed';
}

export type QuizSession = {
    id: string;
    userId: string;
    quizId: string;
    questionOrder: string; // JSON string of question IDs
    score: number;
    position: number;
    completedAt: string;
}

export type Notification = {
    id: string;
    userId: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
}

export type Message = {
    id: string;
    userId: string;
    username: string;
    userAvatar: string;
    subject: string;
    body: string;
    isRead: boolean;
    createdAt: string;
    replies: {
        from: 'admin' | 'user';
        body: string;
        createdAt: string;
    }[];
};

export type LeaderboardEntry = {
    quizId: string;
    userId: string;
    username: string;
    score: number;
    completedAt: string;
};

export type Comment = {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  content: string;
  createdAt: string;
};

export type Post = {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  likes: string[];
  comments: Comment[];
  views: number;
  shares: number;
};

export type P2PTransaction = {
    id: string;
    senderId: string;
    receiverId: string;
    senderAccountId: string;
    receiverAccountId: string;
    amount: number;
    status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'HELD_FOR_REVIEW' | 'CANCELLED';
    description?: string;
    createdAt: string;
    completedAt?: string;
}

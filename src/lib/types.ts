

export type SecurityQuestion = {
    question: string;
    answer: string;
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
};

export type Quiz = {
  id: string;
  title: string;
  description:string;
  category: string;
  entryFee: number; // Corrected from entry_fee
  prizePool: number; // Corrected from prize_pool
  participantLimit: number | 'Unlimited'; // Corrected from participant_limit
  questionCount: number; // Corrected from question_count
  entryStart: string; // Corrected from entry_start
  entryEnd: string; // Corrected from entry_end
  quizStart: string; // Corrected from quiz_start
  status: 'DRAFT' | 'REGISTRATION_OPEN' | 'REGISTRATION_CLOSED' | 'LIVE' | 'COMPLETED';
  createdBy: string; // foreign key to Users table
  participants: number; // No longer optional
};


export type Question = {
  id: string;
  quizId: string; // Corrected from quiz_id
  questionText: string; // Corrected from question_text
  options: { [key: string]: string }; // e.g. { A: 'Option A', B: 'Option B' }
  correctAnswer: string; // Corrected from correct_answer, e.g. 'A'
  createdAt?: string; // Corrected from created_at
};

export type Transaction = {
  id: string;
  userId: string; // Corrected from user_id
  quizId?: string; // For entry fees
  amount: number;
  transactionHash?: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'TIMEOUT_EXPIRED' | 'REJECTED';
  adminNotes?: string;
  createdAt: string; // Corrected from created_at
  expiresAt?: string; // Corrected from expires_at
  processedAt?: string; // Corrected from processed_at
  type: 'Deposit' | 'Entry Fee' | 'Winnings' | 'P2P Transfer';
  username?: string;
  description?: string;
};

export type Participant = {
    id: string;
    userId: string; // Corrected from user_id
    quizId: string; // Corrected from quiz_id
    joinedAt: string; // Corrected from joined_at
    status: 'Registered' | 'Playing' | 'Completed';
    // score?: number;
    // position?: number;
}

export type QuizSession = {
    id: string;
    userId: string; // Corrected from user_id
    quizId: string; // Corrected from quiz_id
    questionOrder: string; // JSON string of question IDs
    score: number;
    position: number;
    completedAt: string; // Corrected from completed_at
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

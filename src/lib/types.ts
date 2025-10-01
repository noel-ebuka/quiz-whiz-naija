
export type User = {
  id: string;
  username: string;
  email: string;
  whatsappNumber?: string;
  balance: number;
  totalWinnings: number; // This might be a derived field
  accountStatus: 'Active' | 'Inactive'; // This might be a derived field
  createdAt: string;
  lastLogin: string; // This might be a derived field
  isAdmin: boolean;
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
  participants: number;
};

export type Question = {
  id: string;
  quizId: string;
  questionText: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
};

export type Transaction = {
  id: string;
  userId: string;
  username: string;
  amount: number;
  type: 'Deposit' | 'Entry Fee' | 'Winnings'; // This helps categorize transactions
  transactionHash?: string;
  status: 'PENDING' | 'USER_CONFIRMED' | 'COMPLETED' | 'FAILED' | 'TIMEOUT_EXPIRED' | 'REJECTED';
  createdAt: string;
  expiresAt?: string;
  processedAt?: string;
  adminNotes?: string;
};

export type Participant = {
    id: string;
    userId: string;
    username: string;
    quizId: string;
    joinedAt: string;
    status: 'Registered' | 'Playing' | 'Completed';
    score?: number;
    position?: number;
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

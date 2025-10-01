
export type User = {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  balance: number;
  is_admin: boolean;
  created_at: string;
  whatsappNumber?: string;
  totalWinnings: number; // This might be a derived field
  accountStatus: 'Active' | 'Inactive'; // This might be a derived field
  lastLogin: string; // This might be a derived field
};

export type Quiz = {
  id: string;
  title: string;
  description:string;
  category: string;
  entry_fee: number;
  prize_pool: number;
  participant_limit: number | 'Unlimited';
  question_count: number;
  entry_start: string;
  entry_end: string;
  quiz_start: string;
  status: 'DRAFT' | 'REGISTRATION_OPEN' | 'REGISTRATION_CLOSED' | 'LIVE' | 'COMPLETED';
  created_by: string; // foreign key to Users table
  participants?: number; // Optional, can be derived
};

export type Question = {
  id: string;
  quiz_id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'option_a' | 'option_b' | 'option_c' | 'option_d';
  created_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  amount: number;
  transaction_hash?: string;
  status: 'PENDING' | 'USER_CONFIRMED' | 'COMPLETED' | 'FAILED' | 'TIMEOUT_EXPIRED' | 'REJECTED';
  admin_notes?: string;
  created_at: string;
  expires_at?: string;
  processed_at?: string;
  // Fields from old types to keep compatibility
  type?: 'Deposit' | 'Entry Fee' | 'Winnings';
  username?: string;
  expiresAt?: string;
};

export type Participant = {
    id: string;
    user_id: string;
    quiz_id: string;
    joined_at: string;
    status: 'Registered' | 'Playing' | 'Completed';
    // score?: number;
    // position?: number;
}

export type QuizSession = {
    id: string;
    user_id: string;
    quiz_id: string;
    question_order: string; // JSON string of question IDs
    score: number;
    position: number;
    completed_at: string;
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

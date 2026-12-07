export type Language = 'fa' | 'en';
export type ThemeMode = 'dark' | 'light';

export type UserRole = 'student' | 'assistant' | 'admin' | 'owner';

export type LeagueTier = 'bronze' | 'silver' | 'gold' | 'diamond' | 'mythic';

export interface UserProfile {
  id: string;
  phone: string;
  username: string;
  displayName: string;
  avatar: string;
  role: UserRole;
  coins: number;
  hearts: number;
  maxHearts: number;
  xp: number;
  level: number;
  league: LeagueTier;
  leaguePoints: number;
  streak: number;
  lastActiveDate: string;
  subscription?: {
    planId: string;
    expiresAt: string;
    isActive: boolean;
    tier: string;
  };
  frameId?: string;
  badgeId?: string;
  titleId?: string;
  themeId?: string;
  referralCode: string;
  referralCount: number;
  completedStages: {
    generalKnowledge: number[]; // stage numbers
    entertainment: number[];
  };
  highScores: Record<string, number>;
  createdAt: string;
}

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface StageQuestion {
  id: string;
  question: string;
  correctAnswer: string;
  options: string[]; // 4 options
  explanation?: string;
  mediaType?: 'none' | 'image' | 'audio' | 'video';
  mediaUrl?: string;
  isFourOptionSpecified?: boolean;
}

export interface EducationalStage {
  id: number;
  seasonId: number;
  category: 'general_knowledge' | 'entertainment';
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  descriptionEn: string;
  questionsCount: number;
  isHard: boolean;
  xpReward: number;
  bonusHardXp: number;
  isSubscribersOnly: boolean;
  questions: StageQuestion[];
}

export type ChallengeFormat =
  | 'video_guess'
  | 'image_reveal'
  | 'spot_difference'
  | 'number_pattern'
  | 'unscramble_word'
  | 'fast_trivia'
  | 'audio_sound'
  | 'odd_one_out'
  | 'chronological_order';

export interface DailyChallenge {
  id: string;
  date: string; // YYYY-MM-DD
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  descriptionEn: string;
  format: ChallengeFormat;
  difficulty: 'easy' | 'medium' | 'hard';
  expectedDurationSec: number;
  baseXp: number;
  speedScoring: boolean;
  mediaUrl?: string;
  mediaType?: 'video' | 'image' | 'audio';
  revealEffect?: 'zoom_out' | 'blur_to_clear' | 'silhouette' | 'partial_crop';
  task: {
    question: string;
    correctAnswer: string;
    options: string[];
    explanation?: string;
    itemsToOrder?: string[];
  };
  status: 'draft' | 'pending_review' | 'approved' | 'rejected' | 'published';
  source: 'curated' | 'ai_generated' | 'admin_custom';
}

export interface DailyTask {
  id: string;
  titleFa: string;
  titleEn: string;
  targetCount: number;
  currentCount: number;
  rewardType: 'coins' | 'hearts' | 'xp';
  rewardAmount: number;
  isClaimed: boolean;
}

export type GameId =
  | 'chess'
  | 'tictactoe'
  | 'connect4'
  | 'battleship'
  | 'checkers'
  | 'othello'
  | 'dots_and_boxes'
  | 'nim'
  | 'ludo'
  | 'snakes_ladders'
  | 'uno'
  | 'gol_pooch'
  | 'bowling'
  | 'darts';

export interface GameMetadata {
  id: GameId;
  titleFa: string;
  titleEn: string;
  category: 'strategy' | 'board' | 'card' | 'skill' | 'group';
  icon: string;
  shortDescFa: string;
  shortDescEn: string;
  rulesFa: string[];
  rulesEn: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  durationMin: number;
  supportsBot: boolean;
  supportsOnline: boolean;
  supportsRoom: boolean;
  minPlayers: number;
  maxPlayers: number;
  coinReward: number;
  xpReward: number;
}

export interface StoreItem {
  id: string;
  type: 'frame' | 'avatar' | 'theme' | 'badge' | 'title' | 'hearts';
  nameFa: string;
  nameEn: string;
  descriptionFa: string;
  descriptionEn: string;
  priceCoins: number;
  iconOrUrl: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface SubscriptionPlan {
  id: string;
  durationMonths: number;
  bonusMonths: number;
  priceToman: number;
  nameFa: string;
  nameEn: string;
  coinReward: number;
  perksFa: string[];
  perksEn: string[];
  isPopular?: boolean;
}

export interface PaymentReceipt {
  id: string;
  userId: string;
  username: string;
  planId: string;
  planName: string;
  amountToman: number;
  trackingCode: string;
  cardLastFour: string;
  receiptImage?: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  username: string;
  subject: string;
  category: 'payment' | 'bug' | 'game' | 'account' | 'suggestion';
  status: 'open' | 'answered' | 'closed';
  messages: {
    id: string;
    senderId: string;
    senderName: string;
    isAdmin: boolean;
    text: string;
    timestamp: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface SafetyReport {
  id: string;
  reporterId: string;
  reporterUsername: string;
  reportedUserId: string;
  reportedUsername: string;
  reason: 'inappropriate_language' | 'harassment' | 'cheating' | 'spam' | 'other';
  details: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
  actionTaken?: string;
}

export interface PlatformConfig {
  platformNameFa: string;
  platformNameEn: string;
  adminEmail: string;
  cardPaymentNumber: string;
  cardOwnerName: string;
  maxDailyHearts: number;
  heartRegenMinutes: number;
  coinsPerWin: number;
  xpPerWin: number;
  streakRewards: number[]; // Day 1 to 7 coins
  subscribersOnlyStageThreshold: number; // default stage 2+
}

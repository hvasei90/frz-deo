import {
  UserProfile,
  DailyTask,
  DailyChallenge,
  PaymentReceipt,
  SupportTicket,
  SafetyReport,
  PlatformConfig,
  Language,
  ThemeMode,
} from '../types';
import { initialDailyChallenges, defaultDailyTasks } from '../data/dailyChallengesData';
import { initialGeneralKnowledgeStages } from '../data/generalKnowledgeData';
import { initialEntertainmentStages } from '../data/entertainmentData';

const USER_KEY = 'frz_deo_user_profile';
const SETTINGS_KEY = 'frz_deo_settings';
const TASKS_KEY = 'frz_deo_daily_tasks';
const CHALLENGES_KEY = 'frz_deo_daily_challenges';
const RECEIPTS_KEY = 'frz_deo_payment_receipts';
const TICKETS_KEY = 'frz_deo_support_tickets';
const REPORTS_KEY = 'frz_deo_safety_reports';
const CONFIG_KEY = 'frz_deo_platform_config';
const CHAT_KEY = 'frz_deo_chat_messages';

export const defaultConfig: PlatformConfig = {
  platformNameFa: 'فرز دئو',
  platformNameEn: 'Frz Deo',
  adminEmail: 'avang20farz2@gmail.com',
  cardPaymentNumber: '۶۰۳۷-۹۹۷۵-۱۲۳۴-۵۶۷۸',
  cardOwnerName: 'مدیریت پلتفرم فرز دئو',
  maxDailyHearts: 5,
  heartRegenMinutes: 30,
  coinsPerWin: 30,
  xpPerWin: 25,
  streakRewards: [10, 20, 30, 40, 50, 75, 150], // Coins for day 1-7
  subscribersOnlyStageThreshold: 2,
};

export const defaultStudentUser: UserProfile = {
  id: 'usr_guest',
  phone: '',
  username: 'guest',
  displayName: 'کاربر مهمان',
  avatar: '👩🏻‍🎓',
  role: 'student',
  coins: 0,
  hearts: 5,
  maxHearts: 5,
  xp: 0,
  level: 1,
  league: 'bronze',
  leaguePoints: 0,
  streak: 0,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  referralCode: '',
  referralCount: 0,
  completedStages: { generalKnowledge: [], entertainment: [] },
  highScores: {},
  createdAt: new Date().toISOString(),
};



// Safe JSON storage helpers
function getStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : fallback;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded or private mode
  }
}

export const appStorage = {
  // User Profile
  getUser: (): UserProfile => {
    const stored = getStored<UserProfile | null>(USER_KEY, null);
    if (!stored || stored.id === 'usr_student_demo' || stored.id === 'usr_owner_admin') {
      setStored(USER_KEY, defaultStudentUser);
      return defaultStudentUser;
    }
    return stored;
  },
  saveUser: (user: UserProfile): void => {
    setStored(USER_KEY, user);
  },


  // Language & Theme Settings
  getSettings: (): { lang: Language; theme: ThemeMode; soundEnabled: boolean; lowBandwidth: boolean } => {
    return getStored(SETTINGS_KEY, {
      lang: 'fa',
      theme: 'dark',
      soundEnabled: true,
      lowBandwidth: false,
    });
  },
  saveSettings: (settings: { lang: Language; theme: ThemeMode; soundEnabled: boolean; lowBandwidth: boolean }) => {
    setStored(SETTINGS_KEY, settings);
  },

  // Daily Tasks
  getTasks: (): DailyTask[] => {
    return getStored<DailyTask[]>(TASKS_KEY, defaultDailyTasks);
  },
  saveTasks: (tasks: DailyTask[]) => {
    setStored(TASKS_KEY, tasks);
  },

  // Daily Challenges
  getChallenges: (): DailyChallenge[] => {
    return getStored<DailyChallenge[]>(CHALLENGES_KEY, initialDailyChallenges);
  },
  saveChallenges: (challenges: DailyChallenge[]) => {
    setStored(CHALLENGES_KEY, challenges);
  },

  // Payment Receipts
  getReceipts: (): PaymentReceipt[] => getStored<PaymentReceipt[]>(RECEIPTS_KEY, []),
  saveReceipts: (receipts: PaymentReceipt[]) => {
    setStored(RECEIPTS_KEY, receipts);
  },

  // Support Tickets
  getTickets: (): SupportTicket[] => getStored<SupportTicket[]>(TICKETS_KEY, []),
  saveTickets: (tickets: SupportTicket[]) => {
    setStored(TICKETS_KEY, tickets);
  },

  // Safety Reports
  getReports: (): SafetyReport[] => getStored<SafetyReport[]>(REPORTS_KEY, []),
  saveReports: (reports: SafetyReport[]) => {
    setStored(REPORTS_KEY, reports);
  },

  // Platform Config
  getConfig: (): PlatformConfig => {
    return getStored<PlatformConfig>(CONFIG_KEY, defaultConfig);
  },
  saveConfig: (config: PlatformConfig) => {
    setStored(CONFIG_KEY, config);
  },

  // Educational Stages customization (for adding stage 8 to entertainment or modifying questions)
  getCustomStages: () => {
    return {
      generalKnowledge: getStored('frz_deo_stages_gk', initialGeneralKnowledgeStages),
      entertainment: getStored('frz_deo_stages_ent', initialEntertainmentStages),
    };
  },
  saveCustomStages: (gk: typeof initialGeneralKnowledgeStages, ent: typeof initialEntertainmentStages) => {
    setStored('frz_deo_stages_gk', gk);
    setStored('frz_deo_stages_ent', ent);
  },
};

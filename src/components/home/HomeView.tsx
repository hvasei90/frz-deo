import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Gamepad2,
  BookOpen,
  CalendarCheck,
  Trophy,
  Coins,
  Heart,
  Zap,
  ArrowRight,
  Play,
  Sparkles,
  Flame,
  Award,
  Clock,
  ShieldCheck,
} from 'lucide-react';

export const HomeView: React.FC = () => {
  const { user, setActiveTab, t } = useApp();

  const isFirstTime = user.xp <= 50;

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-8">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl">
        {/* Background image from generation */}
        <img
          src="/src/assets/images/hero_teen_gamer_1796652853420.jpg"
          alt="Frz Deo Teen Platform"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30 select-none"
        />
        {/* Scrim overlay */}
        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-slate-950 via-slate-950/90 to-transparent" />

        <div className="relative z-10 p-6 sm:p-10 max-w-2xl space-y-4 text-white">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('پلتفرم بازی و یادگیری هوشمند نوجوانان (پایه‌های ۷ تا ۹)', 'Educational Gaming Platform for Grades 7-9')}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
            {isFirstTime ? (
              t('به دنیای رقابت و دانش فرز دئو خوش آمدید!', 'Welcome to Frz Deo!')
            ) : (
              <>
                {t(`سلام ${user.displayName} عزیز!`, `Welcome back, ${user.displayName}!`)}
                <span className="block text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400 mt-1">
                  {t('آماده چالش‌های امروز هستی؟', 'Ready for today\'s quest?')}
                </span>
              </>
            )}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
            {t(
              'محیطی امن و مهیج برای ارتقای هوش، رقابت شطرنج و بازی‌های تخته‌ای، چالش‌های روزانه ۱۰ ثانیه‌ای و آزمون‌های اطلاعات عمومی بدون تبلیغات مزاحم.',
              'A safe, thrilling environment to enhance reasoning, challenge peers in board & card games, and conquer daily speed quests.'
            )}
          </p>

          {/* Quick CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => setActiveTab('challenges')}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-cyan-500/25 transition-all"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{t('حل چالش روزانه امروز (۱۰ ثانیه‌ای)', 'Play Daily Challenge')}</span>
            </button>

            <button
              onClick={() => setActiveTab('educational')}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 border border-slate-700 rounded-xl text-xs sm:text-sm font-semibold transition-all backdrop-blur-sm"
            >
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>{t('ادامه مراحل اطلاعات عمومی', 'Continue Trivia Stages')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Streak */}
        <div
          onClick={() => setActiveTab('challenges')}
          className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:border-orange-500/40 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">{t('زنجیره فعالیت', 'Streak')}</span>
            <div className="w-7 h-7 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Flame className="w-4 h-4 fill-current" />
            </div>
          </div>
          <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
            {user.streak} {t('روز', 'Days')}
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">{t('پاداش روز هفتم', 'Day 7 Reward')}</span>
        </div>

        {/* Coins */}
        <div
          onClick={() => setActiveTab('store')}
          className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:border-amber-500/40 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">{t('سکه‌های شما', 'Coins')}</span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <span className="text-xl font-black text-amber-500 tabular-nums">
            {user.coins.toLocaleString()}
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">{t('خرید آیتم و فریم', 'Shop Cosmetics')}</span>
        </div>

        {/* Hearts */}
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">{t('قلب‌های بازی', 'Hearts')}</span>
            <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <Heart className="w-4 h-4 fill-current" />
            </div>
          </div>
          <span className="text-xl font-black text-rose-500 tabular-nums">
            {user.hearts} / {user.maxHearts}
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">{t('بازیابی خودکار هر ۳۰دقیقه', 'Regens every 30m')}</span>
        </div>

        {/* League */}
        <div
          onClick={() => setActiveTab('competitions')}
          className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:border-cyan-500/40 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">{t('لیگ رقابتی', 'League Tier')}</span>
            <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <span className="text-xl font-black text-cyan-500 uppercase">{user.league}</span>
          <span className="text-[11px] text-slate-400 block mt-0.5 tabular-nums font-mono">{user.leaguePoints} LP</span>
        </div>
      </div>

      {/* Featured Arena Shortcuts: Games & Seasons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shortcut 1: Board & Multiplayer Games */}
        <div
          onClick={() => setActiveTab('games')}
          className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm hover:border-indigo-500/40 transition-all cursor-pointer space-y-4 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold text-indigo-500 group-hover:translate-x-[-4px] rtl:group-hover:translate-x-1 transition-transform">
              {t('ورود به باشگاه بازی‌ها ←', 'Play Games →')}
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('بازی‌های استراتژیک و فکری آنلاین', 'Online Board & Strategy Hub')}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {t('شطرنج، چهار در یک خط، دوز، گل یا پوچ، نقطه و خط، نبرد ناوها با بات یا دوستان مدرسه.', 'Chess, Connect Four, Tic-Tac-Toe, Gol or Pooch, Dots and Boxes, Battleship.')}
            </p>
          </div>
        </div>

        {/* Shortcut 2: Educational Trivia Season 1 */}
        <div
          onClick={() => setActiveTab('educational')}
          className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm hover:border-cyan-500/40 transition-all cursor-pointer space-y-4 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center group-hover:scale-105 transition-transform">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold text-cyan-500 group-hover:translate-x-[-4px] rtl:group-hover:translate-x-1 transition-transform">
              {t('مشاهده مراحل فصل ۱ ←', 'Season 1 Stages →')}
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('۸ مرحله اطلاعات عمومی و ۷ مرحله سرگرمی', '15 Total Stages of Trivia')}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {t('پرسش‌های تایید شده مسابقه: حدس آهنگ معکوس، انیمیشن‌ها، قدیمی‌ترین اختراع و تاریخ رویدادها.', 'Curated quiz stages: reverse song clips, animation recognition, oldest invention and timeline.')}
            </p>
          </div>
        </div>
      </div>

      {/* Events Quick Notice Strip */}
      <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <Clock className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            {t('رویداد آینده: جام نوروزی مدارس — مسابقات شطرنج و چهار در یک خط (ثبت‌نام هم‌اکنون باز است)', 'Upcoming Event: Spring Championship School Cup (Registration is open)')}
          </span>
        </div>

        <button
          onClick={() => setActiveTab('competitions')}
          className="text-indigo-500 hover:text-indigo-400 font-bold whitespace-nowrap"
        >
          {t('مشاهده و ثبت‌نام در مسابقات ←', 'View & Register →')}
        </button>
      </div>
    </div>
  );
};

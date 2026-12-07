import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Home,
  Gamepad2,
  BookOpen,
  CalendarCheck,
  Trophy,
  BarChart3,
  MessageSquare,
  CalendarDays,
  ShoppingBag,
  Sparkles,
  User,
  Headphones,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, activeTab, setActiveTab, t } = useApp();

  const navItems = [
    { id: 'home', labelFa: 'خانه', labelEn: 'Home', icon: Home },
    { id: 'games', labelFa: 'بازی‌ها', labelEn: 'Games', icon: Gamepad2 },
    { id: 'educational', labelFa: 'اطلاعات عمومی و سرگرمی', labelEn: 'Knowledge & Trivia', icon: BookOpen },
    { id: 'challenges', labelFa: 'چالش‌های روزانه', labelEn: 'Daily Challenges', icon: CalendarCheck },
    { id: 'competitions', labelFa: 'لیگ‌ها و مسابقات', labelEn: 'Leagues & Cups', icon: Trophy },
    { id: 'leaderboards', labelFa: 'جدول رتبه‌بندی', labelEn: 'Leaderboards', icon: BarChart3 },
    { id: 'chats', labelFa: 'پیام‌ها و دوستان', labelEn: 'Chats & Friends', icon: MessageSquare },
    { id: 'events', labelFa: 'تقویم رویدادها', labelEn: 'Events Calendar', icon: CalendarDays },
    { id: 'store', labelFa: 'فروشگاه آیتم‌ها', labelEn: 'Cosmetics Store', icon: ShoppingBag },
    { id: 'subscription', labelFa: 'اشتراک ویژه VIP', labelEn: 'VIP Pass', icon: Sparkles },
    { id: 'profile', labelFa: 'پروفایل کاربری', labelEn: 'My Profile', icon: User },
    { id: 'support', labelFa: 'پشتیبانی و راهنما', labelEn: 'Support Desk', icon: Headphones },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 border-inline-end border-slate-200 dark:border-slate-800/80 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md p-4 space-y-6 min-h-[calc(100vh-61px)]">
      {/* Student Profile Quick Card */}
      <div
        onClick={() => setActiveTab('profile')}
        className="p-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 rounded-xl cursor-pointer hover:border-indigo-500/40 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <div className="text-2xl w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 group-hover:scale-105 transition-transform">
            {user.avatar || '👩🏻‍🎓'}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.displayName}</h4>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>@{user.username}</span>
              <span aria-hidden="true">·</span>
              <span className="text-indigo-500 dark:text-indigo-400 font-medium">
                {t('سطح', 'Lv')} {user.level}
              </span>
            </div>
          </div>
        </div>

        {/* Level XP Progress Bar */}
        <div className="mt-3">
          <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
            <span>{t('پیشرفت XP', 'XP Progress')}</span>
            <span className="tabular-nums font-mono">{user.xp % 100} / 100</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-cyan-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${(user.xp % 100) || 15}%` }}
            />
          </div>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 font-semibold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-900/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
              <span className="truncate">{t(item.labelFa, item.labelEn)}</span>
            </button>
          );
        })}

        {user.role === 'owner' && <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800/80">
          <button
            onClick={() => setActiveTab('admin')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'admin'
                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30 font-semibold'
                : 'text-amber-600 dark:text-amber-400/90 hover:bg-amber-500/10'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            <span className="truncate">{t('پنل مدیریت فرز دئو', 'Admin Console')}</span>
          </button>
        </div>}
      </nav>

      {/* Streak badge in sidebar footer */}
      <div className="p-3 bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-500/20 rounded-xl text-xs space-y-1">
        <div className="flex items-center justify-between text-orange-600 dark:text-orange-400 font-bold">
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>{t('زنجیره روزانه', 'Daily Streak')}</span>
          </span>
          <span className="tabular-nums">{user.streak} {t('روز', 'days')}</span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {t('حفظ زنجیره پاداش‌های سکه‌ای روز هفتم را باز می‌کند.', 'Maintain your streak for day 7 bonus!')}
        </p>
      </div>
    </aside>
  );
};

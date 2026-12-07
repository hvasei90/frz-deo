import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Home,
  Gamepad2,
  BookOpen,
  CalendarCheck,
  Menu,
  Trophy,
  BarChart3,
  MessageSquare,
  ShoppingBag,
  Sparkles,
  User,
  Headphones,
  ShieldCheck,
  X,
} from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, user, t } = useApp();
  const [showDrawer, setShowDrawer] = useState(false);

  const mainItems = [
    { id: 'home', labelFa: 'خانه', labelEn: 'Home', icon: Home },
    { id: 'games', labelFa: 'بازی‌ها', labelEn: 'Games', icon: Gamepad2 },
    { id: 'educational', labelFa: 'مراحل', labelEn: 'Trivia', icon: BookOpen },
    { id: 'challenges', labelFa: 'چالش‌ها', labelEn: 'Quests', icon: CalendarCheck },
  ];

  const drawerItems = [
    { id: 'competitions', labelFa: 'لیگ‌ها و مسابقات', labelEn: 'Leagues', icon: Trophy },
    { id: 'leaderboards', labelFa: 'رتبه‌بندی برترین‌ها', labelEn: 'Leaderboard', icon: BarChart3 },
    { id: 'chats', labelFa: 'پیام‌ها و گروه‌ها', labelEn: 'Chats', icon: MessageSquare },
    { id: 'store', labelFa: 'فروشگاه سکه‌ای', labelEn: 'Store', icon: ShoppingBag },
    { id: 'subscription', labelFa: 'اشتراک VIP', labelEn: 'VIP Pass', icon: Sparkles },
    { id: 'profile', labelFa: 'پروفایل کاربری', labelEn: 'Profile', icon: User },
    { id: 'support', labelFa: 'پشتیبانی', labelEn: 'Support', icon: Headphones },
    ...(user.role === 'owner' ? [{ id: 'admin', labelFa: 'پنل مدیریت', labelEn: 'Admin Panel', icon: ShieldCheck }] : []),
  ];

  return (
    <>
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-2 py-2 safe-area-bottom">
        {mainItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{t(item.labelFa, item.labelEn)}</span>
            </button>
          );
        })}

        <button
          onClick={() => setShowDrawer(true)}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-xs font-medium transition-colors ${
            showDrawer || !mainItems.some((i) => i.id === activeTab)
              ? 'text-indigo-600 dark:text-indigo-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Menu className="w-5 h-5" />
          <span>{t('منو', 'Menu')}</span>
        </button>
      </div>

      {/* Drawer Overlay for Mobile */}
      {showDrawer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end md:hidden">
          <div className="w-72 bg-white dark:bg-slate-900 h-full p-5 flex flex-col space-y-4 shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {t('بخش‌های دیگر پلتفرم', 'All Sections')}
              </span>
              <button
                onClick={() => setShowDrawer(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              {drawerItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setShowDrawer(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-slate-400" />
                    <span>{t(item.labelFa, item.labelEn)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

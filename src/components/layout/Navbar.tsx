import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Coins,
  Heart,
  Zap,
  Globe,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Shield,
  UserCheck,
  Sparkles,
  Wifi,
  Settings,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    user,
    lang,
    theme,
    config,
    soundEnabled,
    lowBandwidth,
    activeTab,
    setActiveTab,
    setLang,
    setTheme,
    setSoundEnabled,
    setLowBandwidth,
    refillHearts,
    spendCoins,
    logout,
    t,
  } = useApp();

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHeartModal, setShowHeartModal] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-4 sm:px-6 py-3">
          {/* Zone 1: Single text element wordmark */}
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white shadow-sm shadow-indigo-500/20 font-black text-sm">
              FZ
            </div>
            <span>{lang === 'fa' ? config.platformNameFa : config.platformNameEn}</span>
          </button>

          {/* Zone 2: 4–5 clean single-line text navigation links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              onClick={() => setActiveTab('games')}
              className={`hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'games' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : ''
              }`}
            >
              {t('بازی‌ها', 'Games')}
            </button>
            <button
              onClick={() => setActiveTab('educational')}
              className={`hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'educational' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : ''
              }`}
            >
              {t('مراحل دانشی', 'Trivia & Stages')}
            </button>
            <button
              onClick={() => setActiveTab('challenges')}
              className={`hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'challenges' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : ''
              }`}
            >
              {t('چالش‌های روزانه', 'Daily Quests')}
            </button>
            <button
              onClick={() => setActiveTab('competitions')}
              className={`hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'competitions' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : ''
              }`}
            >
              {t('لیگ‌ها و رده‌بندی', 'Leagues')}
            </button>
            <button
              onClick={() => setActiveTab('store')}
              className={`hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'store' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : ''
              }`}
            >
              {t('فروشگاه', 'Store')}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action & Compact Resource HUD */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Hearts counter */}
            <button
              onClick={() => setShowHeartModal(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 dark:text-rose-400 border border-rose-500/20 rounded-lg text-xs font-semibold tabular-nums transition-colors"
              title={t('قلب‌های بازی - کلیک برای شارژ', 'Hearts - Click to refill')}
            >
              <Heart className="w-3.5 h-3.5 fill-current" />
              <span>
                {user.hearts}/{user.maxHearts}
              </span>
            </button>

            {/* Coins counter */}
            <button
              onClick={() => setActiveTab('store')}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-lg text-xs font-semibold tabular-nums transition-colors"
              title={t('سکه‌های شما', 'Your Coins')}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{user.coins.toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US')}</span>
            </button>

            {/* XP Level */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 rounded-lg text-xs font-semibold tabular-nums">
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>
                {t('سطح', 'Lv')} {user.level}
              </span>
            </div>

            {user.id === 'usr_guest' ? (
              <button onClick={() => window.dispatchEvent(new Event('frz-open-auth'))} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                {t('ورود / ثبت‌نام', 'Sign in')}
              </button>
            ) : (
              <button onClick={() => { logout(); setActiveTab('home'); }} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold">
                {t('خروج', 'Sign out')}
              </button>
            )}



            {/* Settings button */}
            <button
              onClick={() => setShowSettingsModal(true)}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={t('تنظیمات، زبان و تم', 'Settings & Preferences')}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Heart Refill Modal */}
      {showHeartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
              <Heart className="w-6 h-6 fill-current animate-pulse" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {t('شارژ قلب‌های بازی', 'Refill Game Hearts')}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t(
                `هر قلب به شما اجازه شرکت در یک چالش یا مرحله را می‌دهد. هر ۳۰ دقیقه ۱ قلب به صورت خودکار شارژ می‌شود (حداکثر ${config.maxDailyHearts} قلب). یا می‌توانید با ۶۰ سکه فورا شارژ کنید.`,
                `Each heart allows one quiz attempt. 1 heart recovers every 30 minutes up to ${config.maxDailyHearts}. Or refill all immediately for 60 coins.`
              )}
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={() => {
                  if (spendCoins(60)) {
                    refillHearts();
                    setShowHeartModal(false);
                  }
                }}
                disabled={user.coins < 60 || user.hearts >= user.maxHearts}
                className="px-4 py-2 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                {t('شارژ کامل با ۶۰ سکه', 'Full Refill for 60 Coins')}
              </button>
              <button
                onClick={() => setShowHeartModal(false)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                {t('بستن', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-500" />
                <span>{t('تنظیمات پلتفرم فرز دئو', 'Frz Deo Platform Settings')}</span>
              </h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm">
              {/* Language Switch */}
              <div className="flex items-center justify-between">
                <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-slate-400" />
                  {t('زبان کاربری (Language)', 'Language')}
                </span>
                <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <button
                    onClick={() => setLang('fa')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      lang === 'fa'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    فارسی (RTL)
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      lang === 'en'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    English (LTR)
                  </button>
                </div>
              </div>

              {/* Theme Switch */}
              <div className="flex items-center justify-between">
                <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  {theme === 'dark' ? <Moon className="w-4 h-4 text-slate-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                  {t('حالت نمایش (تم)', 'Theme')}
                </span>
                <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <button
                    onClick={() => setTheme('dark')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      theme === 'dark'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    {t('تاریک', 'Dark')}
                  </button>
                  <button
                    onClick={() => setTheme('light')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      theme === 'light'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    {t('روشن', 'Light')}
                  </button>
                </div>
              </div>

              {/* Sound Effects */}
              <div className="flex items-center justify-between">
                <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
                  {t('افکت‌های صوتی بازی', 'Sound FX')}
                </span>
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    soundEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      soundEnabled ? 'ltr:translate-x-5 rtl:-translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Weak Connection / Low Bandwidth Mode */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-emerald-400" />
                    {t('حالت اینترنت ضعیف (صرفه‌جویی دیتا)', 'Weak Internet / Data Saver')}
                  </span>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t('کاهش انیمیشن‌های سنگین و بارگذاری سریع', 'Reduces heavy animations & optimizes bandwidth')}
                  </p>
                </div>
                <button
                  onClick={() => setLowBandwidth(!lowBandwidth)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    lowBandwidth ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      lowBandwidth ? 'ltr:translate-x-5 rtl:-translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>


            </div>
          </div>
        </div>
      )}
    </>
  );
};

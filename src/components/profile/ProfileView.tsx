import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { leaguesInfo } from '../../data/economyData';
import {
  User,
  Shield,
  Trophy,
  Zap,
  Coins,
  Heart,
  Share2,
  Copy,
  Check,
  Award,
  Sparkles,
  Lock,
  Flame,
  CheckCircle2,
} from 'lucide-react';

export const ProfileView: React.FC = () => {
  const { user, updateUserProfile, t } = useApp();

  const [copiedCode, setCopiedCode] = useState(false);
  const [displayNameInput, setDisplayNameInput] = useState(user.displayName);
  const avatarOptions = ['👩🏻‍🎓', '👩🏼‍💻', '👩🏽‍🔬', '👩🏻‍🚀', '👸🏻', '🧚‍♀️', '🦄', '🌸', '🎀', '🦋', '🐱', '🐼', '🌷', '💜', '⭐', '🪷'];
  const [isEditing, setIsEditing] = useState(false);

  const achievements = [
    {
      id: 'ach_first_win',
      titleFa: 'نخستین پیروزی',
      titleEn: 'First Victory',
      descFa: 'کسب اولین پیروزی در بازی‌های تخته‌ای و استراتژیک',
      icon: '🏆',
      isUnlocked: true,
    },
    {
      id: 'ach_quiz_master',
      titleFa: 'استاد اطلاعات عمومی',
      titleEn: 'Trivia Master',
      descFa: 'تکمیل موفق مرحله اول اطلاعات عمومی با نمره بالای ۹۰٪',
      icon: '📚',
      isUnlocked: user.completedStages.generalKnowledge.length > 0,
    },
    {
      id: 'ach_streak_7',
      titleFa: 'پشتکار آتشین ۷ روزه',
      titleEn: '7-Day Streak',
      descFa: 'حضور و حل چالش‌های روزانه برای ۷ روز متوالی',
      icon: '🔥',
      isUnlocked: user.streak >= 7,
    },
    {
      id: 'ach_100_wins',
      titleFa: 'استاد ۱۰۰ پیروزی',
      titleEn: '100 Matches Won',
      descFa: 'پیروزی در ۱۰۰ رقابت آنلاین و دوستانه',
      icon: '⚔️',
      isUnlocked: false,
    },
  ];

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(user.referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSaveProfile = () => {
    if (!displayNameInput.trim()) return;
    updateUserProfile({ displayName: displayNameInput.trim() });
    setIsEditing(false);
  };

  const currentLeague = leaguesInfo[user.league];

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 space-y-8">
      {/* Profile Card Header */}
      <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-right">
        {/* Avatar with equipped frame effect */}
        <div className="relative">
          <div
            className={`w-24 h-24 rounded-3xl bg-indigo-500/10 border-2 flex items-center justify-center text-5xl shadow-lg transition-transform hover:scale-105 ${
              user.frameId === 'frame_gold_master'
                ? 'border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.6)] ring-4 ring-amber-300'
                : user.frameId === 'frame_neon_cyan'
                ? 'border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            {user.avatar || '👩🏻‍🎓'}
          </div>
          {user.subscription?.isActive && (
            <div className="absolute -bottom-2 -end-2 px-2 py-0.5 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-[10px] font-black rounded-lg shadow-sm">
              VIP
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2 max-w-xl">
          <span className="w-full text-xs font-bold text-slate-500">{t('انتخاب آواتار', 'Choose avatar')}</span>
          {avatarOptions.map((avatar) => (
            <button key={avatar} type="button" onClick={() => updateUserProfile({ avatar })}
              aria-label={`${t('انتخاب آواتار', 'Select avatar')} ${avatar}`}
              className={`w-10 h-10 rounded-xl text-2xl border transition-colors ${user.avatar === avatar ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/30' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400'}`}>
              {avatar}
            </button>
          ))}
        </div>

        {/* User Info & Stats */}
        <div className="flex-1 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={displayNameInput}
                    onChange={(e) => setDisplayNameInput(e.target.value)}
                    className="px-3 py-1 rounded-lg border border-indigo-500 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white"
                  />
                  <button
                    onClick={handleSaveProfile}
                    className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold"
                  >
                    {t('ذخیره', 'Save')}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-xl font-black text-slate-900 dark:text-white">{user.displayName}</h1>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-xs text-indigo-500 hover:underline font-semibold"
                  >
                    {t('(ویرایش نام)', '(Edit)')}
                  </button>
                </div>
              )}
              <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-slate-400 font-mono mt-0.5">
                <span>@{user.username}</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-500 font-medium">{t('حساب دانش‌آموزی تأییدشده', 'Verified Student')}</span>
              </div>
            </div>

            {/* League Badge */}
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold ${currentLeague?.bgColor}`}>
              <Trophy className={`w-4 h-4 ${currentLeague?.color}`} />
              <span className={currentLeague?.color}>{currentLeague?.nameFa}</span>
            </div>
          </div>

          {/* Level Progress */}
          <div className="pt-2">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>{t(`سطح ${user.level}`, `Level ${user.level}`)}</span>
              <span className="tabular-nums font-mono">{user.xp} XP</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-cyan-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${(user.xp % 100) || 20}%` }}
              />
            </div>
          </div>

          {/* Economy Counters Bar */}
          <div className="flex items-center justify-center sm:justify-start gap-5 pt-3 text-xs">
            <div className="flex items-center gap-1.5 text-amber-500 font-bold tabular-nums">
              <Coins className="w-4 h-4" />
              <span>{user.coins.toLocaleString()} {t('سکه', 'Coins')}</span>
            </div>
            <div className="flex items-center gap-1.5 text-rose-500 font-bold tabular-nums">
              <Heart className="w-4 h-4 fill-current" />
              <span>{user.hearts} / {user.maxHearts} {t('قلب', 'Hearts')}</span>
            </div>
            <div className="flex items-center gap-1.5 text-orange-500 font-bold tabular-nums">
              <Flame className="w-4 h-4 fill-current" />
              <span>{user.streak} {t('روز زنجیره', 'Days')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Referral Program Card */}
      <div className="p-6 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl text-white shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Share2 className="w-4 h-4" />
              <span>{t('برنامه معرفی دوستان (دعوت از همکلاسی‌ها)', 'Referral Program')}</span>
            </div>
            <h3 className="text-base font-bold">
              {t('با دعوت دوستان خود اشتراک رایگان هدیه بگیرید!', 'Earn Free VIP Months by Inviting Friends!')}
            </h3>
          </div>

          {/* Referral Code Copy */}
          <div className="flex items-center gap-2 p-1.5 bg-slate-900 border border-slate-700 rounded-xl">
            <span className="px-2 font-mono font-bold text-amber-400 text-xs">{user.referralCode}</span>
            <button
              onClick={handleCopyReferral}
              className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              title={t('کپی کد معرف', 'Copy Code')}
            >
              {copiedCode ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Milestone Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-slate-400 block">{t('۵ دعوت موفق', '5 Referrals')}</span>
            <span className="font-bold text-emerald-400 block">{t('۱ ماه اشتراک رایگان هدیه', '+1 Free Month')}</span>
            <span className="text-[10px] text-slate-500">{user.referralCount} / 5</span>
          </div>

          <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-slate-400 block">{t('۱۰ دعوت موفق', '10 Referrals')}</span>
            <span className="font-bold text-cyan-400 block">{t('۲ ماه اشتراک رایگان هدیه', '+2 Free Months')}</span>
            <span className="text-[10px] text-slate-500">{user.referralCount} / 10</span>
          </div>

          <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-slate-400 block">{t('۲۰ دعوت موفق', '20 Referrals')}</span>
            <span className="font-bold text-amber-400 block">{t('۴ ماه اشتراک رایگان هدیه', '+4 Free Months')}</span>
            <span className="text-[10px] text-slate-500">{user.referralCount} / 20</span>
          </div>
        </div>
      </div>

      {/* Achievements Feed */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-indigo-500" />
          <span>{t('نشان‌های افتخار و دستاوردها', 'Player Achievements')}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${
                ach.isUnlocked
                  ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm'
                  : 'bg-slate-50/50 dark:bg-slate-950/40 border-slate-200/80 dark:border-slate-800/60 opacity-60'
              }`}
            >
              <div className="text-3xl w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                {ach.icon}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {t(ach.titleFa, ach.titleEn)}
                  </h4>
                  {ach.isUnlocked && (
                    <span className="text-[10px] text-emerald-500 font-bold">✓ {t('باز شده', 'Unlocked')}</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">{ach.descFa}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

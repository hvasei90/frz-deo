import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BarChart3, Trophy, Medal, Crown, Filter, Users, Globe } from 'lucide-react';

interface LeaderboardUser {
  rank: number;
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  level: number;
  league: string;
  lp: number;
  xp: number;
  isCurrentUser?: boolean;
}

export const LeaderboardsView: React.FC = () => {
  const { user, t } = useApp();

  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly' | 'all_time'>('weekly');
  const [scope, setScope] = useState<'global' | 'friends' | 'school'>('global');

  const rankingUsers: LeaderboardUser[] = [
    {
      rank: 1,
      id: 'usr_1',
      username: 'soren_pro',
      displayName: 'سورن محمدی',
      avatar: '🦊',
      level: 14,
      league: 'mythic',
      lp: 1840,
      xp: 1420,
    },
    {
      rank: 2,
      id: 'usr_2',
      username: 'yasaman_chess',
      displayName: 'یاسمن حسینی',
      avatar: '🧕',
      level: 12,
      league: 'diamond',
      lp: 1210,
      xp: 1150,
    },
    {
      rank: 3,
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      level: user.level,
      league: user.league,
      lp: user.leaguePoints,
      xp: user.xp,
      isCurrentUser: true,
    },
    {
      rank: 4,
      id: 'usr_4',
      username: 'bardia_quiz',
      displayName: 'بردیا کریمی',
      avatar: '🦁',
      level: 8,
      league: 'gold',
      lp: 540,
      xp: 490,
    },
    {
      rank: 5,
      id: 'usr_5',
      username: 'negar_genius',
      displayName: 'نگار رضوانی',
      avatar: '⚡',
      level: 7,
      league: 'gold',
      lp: 510,
      xp: 460,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400">
            <Trophy className="w-4 h-4" />
            <span>{t('جدول رسمی رده‌بندی کشوری', 'National Ranked Leaderboard')}</span>
          </div>
          <h1 className="text-2xl font-black">{t('تالار برترین دانش‌آموزان', 'Hall of Fame')}</h1>
          <p className="text-xs text-slate-300">
            {t('رتبه‌بندی بر اساس پیروزی‌های واقعی در مسابقات و چالش‌های روزانه', 'Rankings backed by verified match scores')}
          </p>
        </div>

        {/* Timeframe Filter */}
        <div className="flex p-1 bg-slate-900 border border-slate-700 rounded-xl text-xs">
          {[
            { id: 'daily', labelFa: 'روزانه', labelEn: 'Daily' },
            { id: 'weekly', labelFa: 'هفتگی', labelEn: 'Weekly' },
            { id: 'monthly', labelFa: 'ماهانه', labelEn: 'Monthly' },
            { id: 'all_time', labelFa: 'کل زمان‌ها', labelEn: 'All Time' },
          ].map((tf) => (
            <button
              key={tf.id}
              onClick={() => setTimeframe(tf.id as any)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                timeframe === tf.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t(tf.labelFa, tf.labelEn)}
            </button>
          ))}
        </div>
      </div>

      {/* Scope Filter */}
      <div className="flex gap-2 text-xs">
        <button
          onClick={() => setScope('global')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border transition-colors ${
            scope === 'global'
              ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-500'
              : 'border-slate-200 dark:border-slate-800 text-slate-500'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{t('سراسری (کشوری)', 'National')}</span>
        </button>
        <button
          onClick={() => setScope('friends')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border transition-colors ${
            scope === 'friends'
              ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-500'
              : 'border-slate-200 dark:border-slate-800 text-slate-500'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t('دوستان من', 'Friends')}</span>
        </button>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {rankingUsers.map((item) => (
            <div
              key={item.id}
              className={`flex items-center justify-between p-4 sm:px-6 transition-colors ${
                item.isCurrentUser
                  ? 'bg-indigo-50/70 dark:bg-indigo-950/30 font-bold'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              {/* Rank & User Info */}
              <div className="flex items-center gap-4">
                <div className="w-8 flex items-center justify-center font-black text-sm tabular-nums">
                  {item.rank === 1 ? (
                    <span className="text-xl">🥇</span>
                  ) : item.rank === 2 ? (
                    <span className="text-xl">🥈</span>
                  ) : item.rank === 3 ? (
                    <span className="text-xl">🥉</span>
                  ) : (
                    <span className="text-slate-400">#{item.rank}</span>
                  )}
                </div>

                <div className="text-2xl w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200/80 dark:border-slate-700/80">
                  {item.avatar}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{item.displayName}</span>
                    {item.isCurrentUser && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500 text-white font-bold">
                        {t('شما', 'You')}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 font-mono">@{item.username}</span>
                </div>
              </div>

              {/* LP & Level */}
              <div className="flex items-center gap-6">
                <div className="text-right sm:text-right">
                  <span className="text-[11px] text-slate-400 block">{t('سطح', 'Level')}</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                    {item.level}
                  </span>
                </div>

                <div className="text-left sm:text-left min-w-[70px]">
                  <span className="text-[11px] text-slate-400 block">{t('امتیاز لیگ', 'League Points')}</span>
                  <span className="text-sm font-black text-indigo-500 tabular-nums font-mono">
                    {item.lp.toLocaleString()} LP
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

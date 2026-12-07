import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { leaguesInfo } from '../../data/economyData';
import { LeagueTier } from '../../types';
import {
  Trophy,
  Shield,
  Medal,
  Gem,
  Crown,
  Calendar,
  Users,
  Award,
  CheckCircle2,
  Clock,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface Tournament {
  id: string;
  titleFa: string;
  titleEn: string;
  gameTitle: string;
  startDate: string;
  participantsCount: number;
  maxParticipants: number;
  prizeCoins: number;
  prizeXp: number;
  isRegistered: boolean;
  bracket: {
    round1: string[];
    semis: string[];
    finals: string[];
    champion?: string;
  };
}

export const CompetitionsView: React.FC = () => {
  const { user, t } = useApp();

  const [tournaments, setTournaments] = useState<Tournament[]>([
    {
      id: 'tour_nowruz',
      titleFa: 'جام بزرگ مدارس — فصل بهاره',
      titleEn: 'Grand School Championship — Spring Cup',
      gameTitle: 'شطرنج و چهار در یک خط',
      startDate: '۲۵ اسفند ۱۴۰۵',
      participantsCount: 48,
      maxParticipants: 64,
      prizeCoins: 1000,
      prizeXp: 500,
      isRegistered: false,
      bracket: {
        round1: ['علیرضا', 'سهراب', 'مانی', 'آریا', 'مهرداد', 'پارسا', 'نیما', 'کیان'],
        semis: ['علیرضا', 'آریا', 'مهرداد', 'کیان'],
        finals: ['علیرضا', 'کیان'],
        champion: 'علیرضا',
      },
    },
    {
      id: 'tour_connect4',
      titleFa: 'کاپ هفتگی چهار در یک خط',
      titleEn: 'Weekly Connect Four Cup',
      gameTitle: 'Connect 4',
      startDate: 'جمعه این هفته ساعت ۱۸',
      participantsCount: 28,
      maxParticipants: 32,
      prizeCoins: 400,
      prizeXp: 250,
      isRegistered: true,
      bracket: {
        round1: ['دانش‌آموز ۷۲', 'سپهر', 'امیرعلی', 'باربد'],
        semis: ['سپهر', 'باربد'],
        finals: ['سپهر', 'باربد'],
      },
    },
  ]);

  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);

  const leagueKeys: LeagueTier[] = ['bronze', 'silver', 'gold', 'diamond', 'mythic'];

  const handleRegisterTournament = (tourId: string) => {
    setTournaments((prev) =>
      prev.map((t) => (t.id === tourId ? { ...t, isRegistered: true, participantsCount: t.participantsCount + 1 } : t))
    );
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-8">
      {/* Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-amber-950 border border-slate-800 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400">
            <Trophy className="w-4 h-4" />
            <span>{t('لیگ‌های دانش‌آموزی و مسابقات رسمی', 'Competitive Leagues & Tournaments')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            {t('رده‌بندی ۵ گانه لیگ و امتیاز LP', '5-Tier Competitive Leagues')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            {t(
              'تفکیک امتیاز دائمی (XP) از امتیاز فصلی لیگ (League Points). هر فصل ۴ هفته به طول می‌انجامد و برترین‌های هر لیگ به رده بالاتر صعود می‌کنند.',
              'XP measures long-term player progression, while League Points (LP) define 4-week competitive standings. Subscriptions do NOT grant LP.'
            )}
          </p>
        </div>

        {/* Current User League Card */}
        <div className="p-4 bg-slate-900/90 border border-indigo-500/30 rounded-2xl shrink-0 text-center space-y-2 w-full sm:w-auto">
          <span className="text-xs text-slate-400 block">{t('لیگ فعلی شما', 'Your Current League')}</span>
          <div className="flex items-center justify-center gap-2">
            <Crown className="w-6 h-6 text-amber-400" />
            <span className="text-lg font-black text-amber-400">{leaguesInfo[user.league]?.nameFa}</span>
          </div>
          <span className="text-xs font-mono text-cyan-400 tabular-nums block font-bold">
            {user.leaguePoints} LP {t('(امتیاز لیگ)', '(League Points)')}
          </span>
        </div>
      </div>

      {/* 5 Leagues Grid Progression */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          <span>{t('مسیر صعود و ارتقا در لیگ‌ها', 'League Progression Tiers')}</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {leagueKeys.map((tier) => {
            const info = leaguesInfo[tier];
            const isUserCurrentLeague = user.league === tier;

            return (
              <div
                key={tier}
                className={`p-4 rounded-2xl border transition-all relative flex flex-col justify-between ${
                  isUserCurrentLeague
                    ? `${info.bgColor} ring-2 ring-indigo-500/50 shadow-md`
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${info.color}`}>{t(info.nameFa, info.nameEn)}</span>
                    {isUserCurrentLeague && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500 text-white">
                        {t('رده شما', 'Active')}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-slate-500 block">
                    {info.minLp}+ LP
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
                    {info.descriptionFa}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Tournaments Section */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-500" />
          <span>{t('تورنومنت‌های فعال مدارس و جوایز', 'Active Cups & School Tournaments')}</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tournaments.map((tour) => (
            <div
              key={tour.id}
              className="p-5 sm:p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-500">
                    {tour.gameTitle}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{tour.startDate}</span>
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {t(tour.titleFa, tour.titleEn)}
                </h3>

                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span>
                    {t('شرکت‌کنندگان:', 'Participants:')}{' '}
                    <strong className="text-slate-800 dark:text-slate-200 tabular-nums">
                      {tour.participantsCount} / {tour.maxParticipants}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t('جایزه:', 'Prize:')}{' '}
                    <strong className="text-amber-500 tabular-nums">+{tour.prizeCoins} سکه</strong>
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => setSelectedTournament(tour)}
                  className="text-xs font-semibold text-indigo-500 hover:text-indigo-400"
                >
                  {t('مشاهده جدول حذفی (Bracket) ←', 'View Bracket →')}
                </button>

                <button
                  onClick={() => handleRegisterTournament(tour.id)}
                  disabled={tour.isRegistered}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    tour.isRegistered
                      ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm'
                  }`}
                >
                  {tour.isRegistered ? t('ثبت‌نام شده ✓', 'Registered ✓') : t('ثبت‌نام در جام', 'Join Cup')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bracket Modal */}
      {selectedTournament && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t(selectedTournament.titleFa, selectedTournament.titleEn)} — {t('جدول حذفی مسابقات', 'Tournament Bracket')}
              </h3>
              <button
                onClick={() => setSelectedTournament(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            {/* Tree Bracket Visualizer */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
              {/* Round 1 */}
              <div className="space-y-3">
                <span className="font-bold text-slate-500 block mb-2">{t('مرحله ۱/۴ نهایی', 'Quarter Finals')}</span>
                {selectedTournament.bracket.round1.map((p, i) => (
                  <div key={i} className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-800 dark:text-slate-200">
                    {p}
                  </div>
                ))}
              </div>

              {/* Semis */}
              <div className="space-y-6 pt-4">
                <span className="font-bold text-slate-500 block mb-2">{t('نیمه‌نهایی', 'Semi Finals')}</span>
                {selectedTournament.bracket.semis.map((p, i) => (
                  <div key={i} className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-200 dark:border-indigo-800 font-bold text-indigo-600 dark:text-indigo-400">
                    {p}
                  </div>
                ))}
              </div>

              {/* Finals */}
              <div className="space-y-8 pt-8">
                <span className="font-bold text-amber-500 block mb-2">{t('فینال بزرگ', 'Final Showdown')}</span>
                {selectedTournament.bracket.finals.map((p, i) => (
                  <div key={i} className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-300 dark:border-amber-700 font-black text-amber-600 dark:text-amber-400 text-center">
                    👑 {p}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

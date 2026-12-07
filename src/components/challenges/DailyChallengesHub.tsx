import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { DailyChallenge, DailyTask } from '../../types';
import { appStorage } from '../../utils/storage';
import { speedXpTable } from '../../data/dailyChallengesData';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import {
  CalendarCheck,
  Zap,
  Timer,
  CheckCircle2,
  Sparkles,
  Award,
  Play,
  RotateCcw,
  Eye,
  AlertCircle,
  HelpCircle,
  Flame,
  Gift,
  Coins,
  Heart,
} from 'lucide-react';

export const DailyChallengesHub: React.FC = () => {
  const { user, addXp, addCoins, refillHearts, t } = useApp();

  const [challenges, setChallenges] = useState<DailyChallenge[]>([]);
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [activeChallenge, setActiveChallenge] = useState<DailyChallenge | null>(null);

  // Play session state
  const [isPlaying, setIsPlaying] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(10);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [challengeResult, setChallengeResult] = useState<{
    correct: boolean;
    speedXp: number;
    baseXp: number;
    totalXp: number;
  } | null>(null);

  // Streak claimed today tracker
  const [streakClaimedToday, setStreakClaimedToday] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const loadedChallenges = appStorage.getChallenges();
    const loadedTasks = appStorage.getTasks();
    setChallenges(loadedChallenges);
    setTasks(loadedTasks);

    // Default to the first published or approved challenge
    const todayChallenge = loadedChallenges.find((c) => c.status === 'published') || loadedChallenges[0];
    setActiveChallenge(todayChallenge);
  }, []);

  // Timer loop when challenge is active
  useEffect(() => {
    if (isPlaying && secondsRemaining > 0) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            handleTimeExpired();
            return 0;
          }
          soundFx.tick();
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, secondsRemaining]);

  const handleStartChallenge = (challenge: DailyChallenge) => {
    setActiveChallenge(challenge);
    setIsPlaying(true);
    setSecondsRemaining(challenge.expectedDurationSec || 10);
    setSelectedOption(null);
    setChallengeResult(null);
    soundFx.tap();
  };

  const handleTimeExpired = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    soundFx.wrong();
    setChallengeResult({
      correct: false,
      speedXp: 0,
      baseXp: 0,
      totalXp: 0,
    });
  };

  const handleSelectAnswer = (option: string) => {
    if (!isPlaying || !activeChallenge) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    setSelectedOption(option);

    const isCorrect = option.trim() === activeChallenge.task.correctAnswer.trim();
    if (isCorrect) {
      // Calculate speed XP from table
      // e.g., if answered in 3rd second (7 seconds left in a 10s challenge):
      const elapsedSecond = Math.max(1, Math.min(10, 11 - secondsRemaining));
      const speedXp = activeChallenge.speedScoring ? speedXpTable[elapsedSecond] || 1 : 0;
      const totalXp = activeChallenge.baseXp + speedXp;

      soundFx.win();
      confetti({ particleCount: 90, spread: 60, origin: { y: 0.6 } });

      addXp(totalXp);
      addCoins(25);

      setChallengeResult({
        correct: true,
        speedXp,
        baseXp: activeChallenge.baseXp,
        totalXp,
      });

      // Update task progress if applicable
      setTasks((prev) => {
        const updated = prev.map((tsk) => {
          if (tsk.id === 'dt_challenge') {
            return { ...tsk, currentCount: 1 };
          }
          return tsk;
        });
        appStorage.saveTasks(updated);
        return updated;
      });
    } else {
      soundFx.wrong();
      setChallengeResult({
        correct: false,
        speedXp: 0,
        baseXp: 0,
        totalXp: 0,
      });
    }
  };

  const handleClaimTask = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.isClaimed || task.currentCount < task.targetCount) return;

    if (task.rewardType === 'coins') addCoins(task.rewardAmount);
    else if (task.rewardType === 'xp') addXp(task.rewardAmount);
    else if (task.rewardType === 'hearts') refillHearts();

    soundFx.win();
    confetti({ particleCount: 40, spread: 45 });

    const updated = tasks.map((t) => (t.id === taskId ? { ...t, isClaimed: true } : t));
    setTasks(updated);
    appStorage.saveTasks(updated);
  };

  const handleClaimDailyStreak = () => {
    if (streakClaimedToday) return;
    setStreakClaimedToday(true);
    addCoins(50);
    soundFx.win();
    confetti({ particleCount: 70, spread: 60 });
  };

  // Compute visual reveal styles based on effect & remaining time
  const getRevealStyle = () => {
    if (!isPlaying) return {};
    const effect = activeChallenge?.revealEffect;
    const progress = (10 - secondsRemaining) / 10; // 0 to 1

    if (effect === 'zoom_out') {
      // Zooms out from 350% to 100%
      const scale = 3.5 - progress * 2.5;
      return { transform: `scale(${scale})`, transition: 'transform 1s linear' };
    }
    if (effect === 'blur_to_clear') {
      // Blurs from 24px down to 0px
      const blur = (1 - progress) * 20;
      return { filter: `blur(${blur}px)`, transition: 'filter 1s linear' };
    }
    if (effect === 'silhouette') {
      // Dark silhouette lightening up
      const brightness = 0.1 + progress * 0.9;
      return { filter: `brightness(${brightness}) contrast(150%)`, transition: 'filter 1s linear' };
    }
    if (effect === 'partial_crop') {
      return { transform: `scale(${2.2 - progress * 1.2})`, transition: 'transform 1s linear' };
    }
    return {};
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-8">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 border border-slate-800 rounded-3xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400">
            <CalendarCheck className="w-4 h-4" />
            <span>{t('سیستم چالش‌های روزانه و هفتگی', 'Daily Quests Engine')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            {t('چالش امروز: حدس سریع در ۱۰ ثانیه', 'Today\'s 10-Second Speed Challenge')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {t('هر ثانیه سریع‌تر پاسخ دهید، امتیاز XP بیشتری از جدول سرعت دریافت خواهید کرد!', 'Answer faster each second to claim maximum speed XP bonuses!')}
          </p>
        </div>

        {/* Speed XP Table Widget */}
        <div className="flex items-center gap-1.5 p-2 bg-slate-900/80 border border-slate-700/60 rounded-2xl text-[11px] font-mono tabular-nums">
          <span className="text-amber-400 font-bold px-2">{t('جدول سرعت:', 'Speed Table:')}</span>
          <span className="text-emerald-400">ثانیه ۱ = ۱۰ XP</span>
          <span className="text-slate-500">·</span>
          <span className="text-cyan-400">ثانیه ۵ = ۶ XP</span>
          <span className="text-slate-500">·</span>
          <span className="text-slate-400">ثانیه ۱۰ = ۱ XP</span>
        </div>
      </div>

      {/* Main Grid: Challenge Arena + Tasks & Streak Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Challenge Arena */}
        <div className="lg:col-span-2 space-y-6">
          {activeChallenge && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-cyan-500/10 text-cyan-500 rounded-lg text-xs font-bold">
                    {t(activeChallenge.titleFa, activeChallenge.titleEn)}
                  </span>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {activeChallenge.baseXp} XP + {t('امتیاز سرعت', 'Speed XP')}
                  </span>
                </div>

                {/* 10s Timer HUD */}
                <div
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black tabular-nums transition-colors ${
                    secondsRemaining <= 3
                      ? 'bg-rose-500/20 text-rose-500 animate-pulse ring-2 ring-rose-500/40'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                  }`}
                >
                  <Timer className="w-4 h-4" />
                  <span>{secondsRemaining}s</span>
                </div>
              </div>

              {/* Visual Display Box */}
              <div className="relative w-full h-64 sm:h-80 bg-slate-950 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-800 shadow-inner group">
                {/* Visual Content with Reveal Effects */}
                <div
                  style={getRevealStyle()}
                  className="w-full h-full flex flex-col items-center justify-center p-6 text-center select-none"
                >
                  {activeChallenge.id === 'dc_zipper' && (
                    <div className="space-y-3">
                      <div className="text-7xl">🤐</div>
                      <div className="w-36 h-8 bg-gradient-to-r from-slate-400 via-slate-200 to-slate-500 rounded-sm mx-auto shadow-lg border-2 border-slate-600 flex items-center justify-between px-2">
                        <div className="w-2 h-4 bg-slate-800 rounded-xs" />
                        <div className="w-2 h-4 bg-slate-800 rounded-xs" />
                        <div className="w-2 h-4 bg-slate-800 rounded-xs" />
                        <div className="w-2 h-4 bg-slate-800 rounded-xs" />
                        <div className="w-2 h-4 bg-slate-800 rounded-xs" />
                      </div>
                    </div>
                  )}

                  {activeChallenge.id === 'dc_eiffel' && (
                    <div className="space-y-2 opacity-80">
                      <div className="text-6xl text-slate-400">🗼</div>
                      <div className="w-20 h-1 bg-slate-600 rounded mx-auto" />
                    </div>
                  )}

                  {activeChallenge.id === 'dc_keyboard' && (
                    <div className="space-y-3">
                      <div className="text-6xl">⌨️</div>
                      <div className="grid grid-cols-6 gap-1 w-48 mx-auto p-1 bg-slate-900 rounded border border-slate-800">
                        {Array.from({ length: 18 }).map((_, i) => (
                          <div key={i} className="w-6 h-4 bg-slate-800 rounded-xs" />
                        ))}
                      </div>
                    </div>
                  )}

                  {activeChallenge.id === 'dc_panda' && (
                    <div className="space-y-2">
                      <div className="text-7xl">🐼</div>
                      <span className="text-xs text-slate-400 font-mono">Zoomed: Eye Patch</span>
                    </div>
                  )}

                  {activeChallenge.id === 'dc_key' && (
                    <div className="space-y-2">
                      <div className="text-7xl">🗝️</div>
                      <span className="text-xs text-amber-300 font-mono">Focus Transitioning</span>
                    </div>
                  )}

                  {activeChallenge.id === 'dc_stitch' && (
                    <div className="space-y-2">
                      <div className="text-7xl">👽</div>
                      <span className="text-xs text-blue-400 font-mono">Alien Ear Notch</span>
                    </div>
                  )}

                  {activeChallenge.id === 'dc_seahorse' && (
                    <div className="space-y-2">
                      <div className="text-7xl">🌊</div>
                      <span className="text-xs text-teal-400 font-mono">Prehensile Tail Clue</span>
                    </div>
                  )}
                </div>

                {/* Overlay prompt when not playing */}
                {!isPlaying && !challengeResult && (
                  <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4">
                    <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                      <Eye className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-lg font-bold text-white">
                        {t('آیا آماده شروع چالش سرعتی هستید؟', 'Ready for the Speed Challenge?')}
                      </h3>
                      <p className="text-xs text-slate-300 max-w-sm">
                        {t('با فشردن دکمه شروع، تایمر ۱۰ ثانیه‌ای آغاز شده و تصویر به مرور واضح‌تر خواهد شد.', 'Press start to begin the 10-second timer and progressive reveal.')}
                      </p>
                    </div>
                    <button
                      onClick={() => handleStartChallenge(activeChallenge)}
                      className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-cyan-500/25 transition-all"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{t('شروع چالش ۱۰ ثانیه‌ای', 'Start 10s Quest')}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Question Text */}
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {activeChallenge.task.question}
                </h3>
                <p className="text-xs text-slate-500">
                  {t(activeChallenge.descriptionFa, activeChallenge.descriptionEn)}
                </p>
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeChallenge.task.options.map((option, idx) => {
                  const isSelected = selectedOption === option;
                  const isCorrect = option.trim() === activeChallenge.task.correctAnswer.trim();

                  let btnStyle =
                    'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:border-cyan-500/50 text-slate-800 dark:text-slate-200';

                  if (challengeResult) {
                    if (isCorrect) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold';
                    } else if (isSelected && !isCorrect) {
                      btnStyle =
                        'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300';
                    } else {
                      btnStyle = 'opacity-40 border-slate-200 dark:border-slate-800';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectAnswer(option)}
                      disabled={!isPlaying}
                      className={`p-3.5 rounded-2xl border text-sm font-medium transition-all text-right sm:text-right flex items-center justify-between ${btnStyle} ${
                        !isPlaying && !challengeResult ? 'opacity-60 cursor-not-allowed' : ''
                      }`}
                    >
                      <span>{option}</span>
                      <span className="text-xs font-mono text-slate-400">#{idx + 1}</span>
                    </button>
                  );
                })}
              </div>

              {/* Result Summary Banner */}
              {challengeResult && (
                <div
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                    challengeResult.correct
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold block">
                      {challengeResult.correct ? t('پاسخ شما کاملاً درست بود! 🏆', 'Correct Guess! 🏆') : t('فرصت تمام شد یا پاسخ نادرست بود! ❌', 'Time out or incorrect! ❌')}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {activeChallenge.task.explanation}
                    </span>
                  </div>

                  {challengeResult.correct && (
                    <div className="text-center shrink-0">
                      <span className="text-xs text-slate-400 block">{t('مجموع پاداش', 'Total XP')}</span>
                      <span className="text-sm font-black text-indigo-500 tabular-nums">
                        +{challengeResult.totalXp} XP
                      </span>
                    </div>
                  )}

                  <button
                    onClick={() => handleStartChallenge(activeChallenge)}
                    className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 transition-colors"
                    title={t('تلاش دوباره', 'Retry')}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Challenge Selector Strip */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-500 block mb-2">
                  {t('سایر چالش‌های هفتگی منبع:', 'Source Content Challenges:')}
                </span>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {challenges.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setActiveChallenge(c);
                        setIsPlaying(false);
                        setChallengeResult(null);
                        setSecondsRemaining(c.expectedDurationSec);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors border ${
                        activeChallenge.id === c.id
                          ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-600 dark:text-cyan-400'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {t(c.titleFa, c.titleEn)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Col: 3 Daily Tasks + 7-Day Streak */}
        <div className="space-y-6">
          {/* 7-Day Activity Streak Widget */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center">
                  <Flame className="w-4 h-4 fill-current animate-bounce" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('زنجیره روزانه فعالیت', '7-Day Activity Streak')}
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    {user.streak} {t('روز متوالی حضور در پلتفرم', 'consecutive days')}
                  </span>
                </div>
              </div>

              <button
                onClick={handleClaimDailyStreak}
                disabled={streakClaimedToday}
                className="px-3 py-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
              >
                {streakClaimedToday ? t('دریافت شد', 'Claimed') : t('دریافت هدیه', 'Claim')}
              </button>
            </div>

            {/* Streak 7 dots representation */}
            <div className="grid grid-cols-7 gap-1 pt-1">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const isReached = day <= user.streak;
                const isSpecial = day === 7;
                return (
                  <div
                    key={day}
                    className={`p-2 rounded-xl text-center space-y-1 border ${
                      isReached
                        ? 'bg-orange-500/10 border-orange-500/30 text-orange-600 dark:text-orange-400 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="text-[10px] block">{t(`روز ${day}`, `D${day}`)}</span>
                    <span className="text-xs">{isSpecial ? '🎁' : isReached ? '🔥' : '🔒'}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Three Daily Tasks */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Gift className="w-4 h-4 text-indigo-500" />
                <span>{t('۳ مأموریت روزانه دانش‌آموز', '3 Daily Quests')}</span>
              </h3>
              <span className="text-[11px] text-slate-500">
                {tasks.filter((t) => t.isClaimed).length} / 3 {t('تکمیل شد', 'Done')}
              </span>
            </div>

            <div className="space-y-3">
              {tasks.map((task) => {
                const canClaim = task.currentCount >= task.targetCount && !task.isClaimed;
                return (
                  <div
                    key={task.id}
                    className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                        {t(task.titleFa, task.titleEn)}
                      </p>
                      <span className="text-[11px] font-bold text-amber-500 shrink-0 tabular-nums">
                        +{task.rewardAmount}{' '}
                        {task.rewardType === 'coins'
                          ? t('سکه', 'Coins')
                          : task.rewardType === 'hearts'
                          ? t('قلب', 'Heart')
                          : 'XP'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex-1 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-500 h-full rounded-full transition-all"
                          style={{
                            width: `${Math.min(100, (task.currentCount / task.targetCount) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 tabular-nums font-mono">
                        {task.currentCount} / {task.targetCount}
                      </span>

                      <button
                        onClick={() => handleClaimTask(task.id)}
                        disabled={!canClaim}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                          task.isClaimed
                            ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-default'
                            : canClaim
                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm'
                            : 'bg-slate-200 dark:bg-slate-700/50 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {task.isClaimed ? t('دریافت شد', 'Claimed') : t('دریافت جایزه', 'Claim')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

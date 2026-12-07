import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { EducationalStage, StageQuestion } from '../../types';
import { initialGeneralKnowledgeStages } from '../../data/generalKnowledgeData';
import { initialEntertainmentStages } from '../../data/entertainmentData';
import { soundFx, playSongSample, stopSongPreview } from '../../utils/audio';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  Sparkles,
  Lock,
  CheckCircle2,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Award,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  Flame,
} from 'lucide-react';

export const EducationalHub: React.FC = () => {
  const { user, completeStage, addXp, addCoins, setActiveTab, t } = useApp();

  const [activeCategory, setActiveCategory] = useState<'general_knowledge' | 'entertainment'>('general_knowledge');
  const [currentQuizStage, setCurrentQuizStage] = useState<EducationalStage | null>(null);

  // Quiz active state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(20);

  const shuffle = <T,>(items: T[]): T[] => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };

  useEffect(() => {
    if (!currentQuizStage || quizCompleted || isAnswerSubmitted) return;
    if (secondsRemaining <= 0) {
      setIsAnswerSubmitted(true);
      setSelectedOption(null);
      stopSongPreview();
      setIsPlayingAudio(false);
      return;
    }
    const timer = window.setTimeout(() => setSecondsRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [currentQuizStage, quizCompleted, isAnswerSubmitted, secondsRemaining]);

  const stagesList = activeCategory === 'general_knowledge' ? initialGeneralKnowledgeStages : initialEntertainmentStages;
  const completedList =
    activeCategory === 'general_knowledge'
      ? user.completedStages.generalKnowledge || []
      : user.completedStages.entertainment || [];

  const handleStartStage = (stage: EducationalStage) => {
    // Check subscription gate: non-subscribers can only play Stage 1
    const isSubscribed = user.subscription?.isActive || user.role === 'owner';
    if (stage.isSubscribersOnly && !isSubscribed) {
      alert(t('این مرحله ویژه دارندگان اشتراک VIP است. برای دسترسی کامل به صفحه اشتراک بروید.', 'This stage requires a VIP Pass. Visit the Subscription tab to unlock all stages.'));
      setActiveTab('subscription');
      return;
    }

    const randomizedQuestions = shuffle(stage.questions).slice(0, Math.min(stage.questionsCount, stage.questions.length)).map((question) => ({ ...question, options: shuffle(question.options) }));
    setCurrentQuizStage({ ...stage, questions: randomizedQuestions });
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setCorrectAnswersCount(0);
    setQuizCompleted(false);
    setSecondsRemaining(20);
    stopSongPreview();
    soundFx.tap();
  };

  const handleSelectOption = (opt: string) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(opt);
    soundFx.tap();
  };

  const handleSubmitAnswer = () => {
    if (!selectedOption || !currentQuizStage) return;

    const currentQ = currentQuizStage.questions[currentQuestionIndex];
    const isCorrect = selectedOption.trim() === currentQ.correctAnswer.trim();

    setIsAnswerSubmitted(true);
    stopSongPreview();
    setIsPlayingAudio(false);

    if (isCorrect) {
      setCorrectAnswersCount((prev) => prev + 1);
      soundFx.correct();
    } else {
      soundFx.wrong();
    }
  };

  const handleNextQuestion = () => {
    if (!currentQuizStage) return;

    if (currentQuestionIndex + 1 < currentQuizStage.questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
      setSecondsRemaining(20);
      stopSongPreview();
      setIsPlayingAudio(false);
    } else {
      // Quiz Finished!
      setQuizCompleted(true);
      const total = currentQuizStage.questions.length;
      const finalCorrect = correctAnswersCount + (selectedOption === currentQuizStage.questions[currentQuestionIndex].correctAnswer ? 0 : 0);
      const percent = Math.round((finalCorrect / total) * 100);

      const passed = percent >= 75;
      if (passed) {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        soundFx.win();

        const categoryKey = activeCategory === 'general_knowledge' ? 'generalKnowledge' : 'entertainment';
        const isFirstTime = completeStage(categoryKey, currentQuizStage.id, percent);

        if (isFirstTime) {
          // Normal reward + hard stage bonus if applicable
          const totalRewardXp = currentQuizStage.xpReward + (currentQuizStage.isHard ? currentQuizStage.bonusHardXp : 0);
          addXp(totalRewardXp);
          addCoins(30);
        }
      }
    }
  };

  const handleAudioPlayback = (index: number) => {
    if (isPlayingAudio) {
      stopSongPreview();
      setIsPlayingAudio(false);
    } else {
      const types: ('reverse' | 'instrumental' | 'acapella' | 'slowmo' | 'speedup' | 'intermittent')[] = [
        'reverse',
        'instrumental',
        'acapella',
        'slowmo',
        'speedup',
        'intermittent',
      ];
      const selectedType = types[index % types.length] || 'reverse';
      playSongSample(selectedType);
      setIsPlayingAudio(true);
    }
  };

  // If inside an active stage quiz
  if (currentQuizStage) {
    const totalQ = currentQuizStage.questions.length;
    const currentQ = currentQuizStage.questions[currentQuestionIndex];
    const passThreshold = Math.ceil(totalQ * 0.75);

    if (quizCompleted) {
      const scorePercent = Math.round((correctAnswersCount / totalQ) * 100);
      const passed = scorePercent >= 75;

      return (
        <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-xl">
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto text-3xl ${
                passed ? 'bg-emerald-500/10 text-emerald-500 ring-8 ring-emerald-500/10' : 'bg-rose-500/10 text-rose-500 ring-8 ring-rose-500/10'
              }`}
            >
              {passed ? '🏆' : '⏳'}
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                {passed ? t('آفرین! شما این مرحله را با موفقیت پشت سر گذاشتید', 'Stage Passed Successfully!') : t('نیاز به تلاش دوباره', 'Stage Incomplete')}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {passed
                  ? t(
                      `شما به ${correctAnswersCount} سوال از ${totalQ} سوال (${scorePercent}٪) پاسخ درست دادید و حد نصاب قبولی (حداقل ۷۵٪) را کسب کردید.`,
                      `You answered ${correctAnswersCount} of ${totalQ} (${scorePercent}%) correctly, exceeding the 75% threshold.`
                    )
                  : t(
                      `شما به ${correctAnswersCount} از ${totalQ} سوال پاسخ دادید (${scorePercent}٪). برای عبور از مرحله نیاز به حداقل ۷۵٪ پاسخ صحیح دارید.`,
                      `You scored ${scorePercent}%. At least 75% correct answers are required to pass.`
                    )}
              </p>
            </div>

            {/* Score pill */}
            <div className="inline-flex items-center gap-4 px-6 py-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700/60">
              <div>
                <span className="text-xs text-slate-500 block">{t('پاسخ صحیح', 'Correct')}</span>
                <span className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                  {correctAnswersCount} / {totalQ}
                </span>
              </div>
              <div className="w-px h-8 bg-slate-200 dark:bg-slate-700" />
              <div>
                <span className="text-xs text-slate-500 block">{t('پاداش مرحله', 'XP Reward')}</span>
                <span className="text-lg font-bold text-indigo-500 tabular-nums">
                  +{currentQuizStage.xpReward + (currentQuizStage.isHard ? currentQuizStage.bonusHardXp : 0)} XP
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                onClick={() => handleStartStage(currentQuizStage)}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-sm font-semibold transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t('تلاش دوباره', 'Retry Stage')}</span>
              </button>
              <button
                onClick={() => {
                  stopSongPreview();
                  setCurrentQuizStage(null);
                }}
                className="flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/20 transition-colors"
              >
                <span>{t('بازگشت به فهرست مراحل', 'Back to Stage List')}</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">
        {/* Header HUD */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => {
              stopSongPreview();
              setCurrentQuizStage(null);
            }}
            className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            {t('← بازگشت به فهرست', '← Back')}
          </button>

          <div className="text-center">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t(currentQuizStage.titleFa, currentQuizStage.titleEn)}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t('سوال', 'Question')} {currentQuestionIndex + 1} {t('از', 'of')} {totalQ}
            </span>
          </div>

          <div className="text-xs font-semibold text-emerald-500 dark:text-emerald-400 tabular-nums">
            {correctAnswersCount} {t('درست', 'correct')}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-indigo-600 h-full transition-all duration-300"
            style={{ width: `${((currentQuestionIndex + 1) / totalQ) * 100}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs font-bold text-slate-500">
          <span>{t('زمان باقی‌مانده', 'Time remaining')}</span>
          <span className={`tabular-nums ${secondsRemaining <= 5 ? 'text-rose-500' : 'text-indigo-500'}`}>{secondsRemaining} {t('ثانیه', 'sec')}</span>
        </div>

        {/* Question Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          {/* Question Text */}
          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed">
              {currentQ.question}
            </h2>

            {/* If audio quiz in Stage 1, show dedicated Web Audio preview player */}
            {currentQuizStage.category === 'entertainment' && currentQuizStage.id === 1 && (
              <div className="p-4 bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center shadow-sm">
                    <Volume2 className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {t('پخش قطعه افکت صوتی', 'Play Audio Effect')}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {t('به نمونه صوتی گوش دهید و نام اثر را حدس بزنید.', 'Listen to the audio sample and identify the track.')}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleAudioPlayback(currentQuestionIndex)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors whitespace-nowrap"
                >
                  {isPlayingAudio ? (
                    <>
                      <VolumeX className="w-4 h-4" />
                      <span>{t('توقف', 'Stop')}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>{t('پخش نمونه صوتی', 'Play Clip')}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 gap-3 pt-2">
            {currentQ.options.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrectAnswer = option.trim() === currentQ.correctAnswer.trim();

              let optionClasses =
                'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-500/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200';

              if (isSelected && !isAnswerSubmitted) {
                optionClasses =
                  'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/30';
              } else if (isAnswerSubmitted) {
                if (isCorrectAnswer) {
                  optionClasses =
                    'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/40';
                } else if (isSelected && !isCorrectAnswer) {
                  optionClasses =
                    'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 ring-2 ring-rose-500/40';
                } else {
                  optionClasses = 'opacity-40 border-slate-200 dark:border-slate-800 text-slate-400';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(option)}
                  disabled={isAnswerSubmitted}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border text-right sm:text-right font-medium text-sm transition-all ${optionClasses}`}
                >
                  <span className="leading-snug">{option}</span>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ltr:ml-3 rtl:mr-3 ${
                      isSelected ? 'border-current bg-current' : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white dark:bg-slate-900" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Explanation if submitted */}
          {isAnswerSubmitted && currentQ.explanation && (
            <div className="p-4 bg-slate-100 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2.5">
              <HelpCircle className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900 dark:text-white block mb-0.5">{t('توضیح طراح:', 'Explanation:')}</span>
                {currentQ.explanation}
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
            {!isAnswerSubmitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedOption}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/20 transition-all"
              >
                {t('ثبت پاسخ', 'Submit Answer')}
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2"
              >
                <span>{currentQuestionIndex + 1 < totalQ ? t('سوال بعدی', 'Next Question') : t('مشاهده نتیجه مرحله', 'View Results')}</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Stages Overview View
  const isSubscribed = user.subscription?.isActive || user.role === 'owner';

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-8">
      {/* Hero Banner Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-slate-800 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400">
            <Sparkles className="w-4 h-4" />
            <span>{t('فصل اول مسابقات هوش و دانش دانش‌آموزی', 'Season 1: Academic Student Trivia League')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {t('مسابقات اطلاعات عمومی و سرگرمی', 'General Knowledge & Entertainment')}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t(
              'شامل ۸ مرحله اطلاعات عمومی و ۷ مرحله آزمون‌های سرگرمی با محتوای اختصاصی. برای باز شدن مرحله بعد، کسب حداقل ۷۵٪ پاسخ صحیح در هر مرحله الزامی است.',
              '8 Stages of General Knowledge and 7 Stages of Entertainment. Pass with >=75% correct answers to progress.'
            )}
          </p>

          <div className="flex items-center gap-4 pt-2 text-xs text-slate-400">
            <span>
              {t('مراحل تکمیل‌شده:', 'Completed:')}{' '}
              <strong className="text-emerald-400 font-bold tabular-nums">
                {completedList.length} / {stagesList.length}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t('حد نصاب عبور:', 'Pass Threshold:')} <strong className="text-white">۷۵٪</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t('مرحله سخت:', 'Hard Stage Bonus:')} <strong className="text-amber-400">+۱۰ XP</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md">
        <button
          onClick={() => setActiveCategory('general_knowledge')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeCategory === 'general_knowledge'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{t('اطلاعات عمومی (۸ مرحله)', 'General Knowledge (8 Stages)')}</span>
        </button>

        <button
          onClick={() => setActiveCategory('entertainment')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeCategory === 'entertainment'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{t('سرگرمی (۷ مرحله)', 'Entertainment (7 Stages)')}</span>
        </button>
      </div>

      {/* Stage Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stagesList.map((stage) => {
          const isCompleted = completedList.includes(stage.id);
          const isLocked = stage.isSubscribersOnly && !isSubscribed;

          return (
            <div
              key={stage.id}
              className={`p-5 sm:p-6 rounded-3xl border transition-all relative flex flex-col justify-between ${
                isCompleted
                  ? 'bg-emerald-500/5 dark:bg-emerald-950/20 border-emerald-500/30'
                  : isLocked
                  ? 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800/80'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500/40'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                      {t('مرحله', 'Stage')} {stage.id}
                    </span>
                    {stage.isHard && (
                      <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-500">
                        <Flame className="w-3 h-3 fill-current" />
                        <span>{t('سخت (+۱۰ XP)', 'Hard (+10 XP)')}</span>
                      </span>
                    )}
                    {isCompleted && (
                      <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-500">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t('تکمیل شد', 'Passed')}</span>
                      </span>
                    )}
                  </div>

                  {isLocked ? (
                    <div className="flex items-center gap-1 text-xs text-amber-500 font-medium">
                      <Lock className="w-3.5 h-3.5" />
                      <span>{t('نیازمند VIP', 'VIP Only')}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 tabular-nums">
                      {stage.questionsCount} {t('سوال', 'Questions')}
                    </span>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {t(stage.titleFa, stage.titleEn)}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t(stage.descriptionFa, stage.descriptionEn)}
                </p>
              </div>

              {/* Card Footer Button */}
              <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                <div className="text-xs text-slate-500">
                  <span>{t('پاداش:', 'Reward:')} </span>
                  <span className="font-semibold text-indigo-500 tabular-nums">
                    +{stage.xpReward + (stage.isHard ? stage.bonusHardXp : 0)} XP
                  </span>
                </div>

                <button
                  onClick={() => handleStartStage(stage)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isLocked
                      ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                      : isCompleted
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-600/20'
                  }`}
                >
                  {isLocked ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>{t('ارتقا به VIP', 'Unlock VIP')}</span>
                    </>
                  ) : isCompleted ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t('تکرار مرحله', 'Replay')}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{t('شروع چالش', 'Start Quiz')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

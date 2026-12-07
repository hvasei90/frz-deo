import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Bot, Globe, Users, Sparkles, HelpCircle } from 'lucide-react';

interface GolPoochProps {
  onBack: () => void;
  mode: 'bot' | 'online' | 'room';
  roomCode?: string;
}

export const GolPoochGame: React.FC<GolPoochProps> = ({ onBack, mode, roomCode }) => {
  const { addCoins, addXp, addLeaguePoints, t } = useApp();

  const [round, setRound] = useState(1);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);

  // 'guessing' = player tries to find bot's gol; 'hiding' = player hides gol and bot guesses
  const [role, setRole] = useState<'guesser' | 'hider'>('guesser');
  const [botHiddenHand, setBotHiddenHand] = useState<'left' | 'right'>('left');
  const [revealed, setRevealed] = useState(false);
  const [roundResult, setRoundResult] = useState<string | null>(null);
  const [gameOver, setGameOver] = useState(false);

  // Setup round
  const startNewRound = (newRole: 'guesser' | 'hider') => {
    setRole(newRole);
    setRevealed(false);
    setRoundResult(null);
    setBotHiddenHand(Math.random() > 0.5 ? 'left' : 'right');
  };

  const handlePlayerGuess = (hand: 'left' | 'right') => {
    if (revealed || gameOver) return;

    setRevealed(true);
    const isGolFound = hand === botHiddenHand;

    if (isGolFound) {
      soundFx.win();
      const newScore = playerScore + 1;
      setPlayerScore(newScore);
      setRoundResult(t(`آفرین! گل در دست ${hand === 'left' ? 'چپ' : 'راست'} بود و شما امتیاز گرفتید!`, `Correct! Gol was in the ${hand} hand!`));

      if (newScore >= 5) {
        setGameOver(true);
        confetti({ particleCount: 80, spread: 60 });
        addCoins(30);
        addXp(25);
        addLeaguePoints(15);
      }
    } else {
      soundFx.wrong();
      const newBotScore = botScore + 1;
      setBotScore(newBotScore);
      setRoundResult(t(`پوچ! گل در دست ${botHiddenHand === 'left' ? 'چپ' : 'راست'} بود و امتیاز به حریف رسید.`, `Empty! Gol was in the ${botHiddenHand} hand.`));

      if (newBotScore >= 5) {
        setGameOver(true);
      }
    }
  };

  const handlePlayerHide = (hand: 'left' | 'right') => {
    if (revealed || gameOver) return;

    setRevealed(true);
    // Bot guesses with 50% probability
    const botChoice = Math.random() > 0.5 ? 'left' : 'right';
    const botGotIt = botChoice === hand;

    if (botGotIt) {
      soundFx.wrong();
      const newBotScore = botScore + 1;
      setBotScore(newBotScore);
      setRoundResult(t(`حریف با زیرکی دست ${botChoice === 'left' ? 'چپ' : 'راست'} شما را حدس زد و گل را پیدا کرد!`, `Bot correctly guessed your ${botChoice} hand!`));
      if (newBotScore >= 5) setGameOver(true);
    } else {
      soundFx.win();
      const newScore = playerScore + 1;
      setPlayerScore(newScore);
      setRoundResult(t(`شما حریف را فریب دادید! حریف دست اشتباه را انتخاب کرد و شما امتیاز گرفتید!`, `Bluff successful! Bot guessed wrong, you earn 1 point!`));
      if (newScore >= 5) {
        setGameOver(true);
        confetti({ particleCount: 80, spread: 60 });
        addCoins(30);
        addXp(25);
        addLeaguePoints(15);
      }
    }
  };

  const handleNextTurn = () => {
    setRound((prev) => prev + 1);
    startNewRound(role === 'guesser' ? 'hider' : 'guesser');
    soundFx.tap();
  };

  const handleResetGame = () => {
    setRound(1);
    setPlayerScore(0);
    setBotScore(0);
    setGameOver(false);
    startNewRound('guesser');
    soundFx.tap();
  };

  return (
    <div className="max-w-xl mx-auto py-6 px-4 space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t('بازگشت به فهرست بازی‌ها', 'Back to Games')}</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 font-bold flex items-center gap-1">
            <Bot className="w-3.5 h-3.5" />
            <span>{t('گل یا پوچ سنتی', 'Gol or Pooch')}</span>
          </span>
        </div>

        <button
          onClick={handleResetGame}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Score HUD */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="text-right sm:text-right">
          <span className="text-xs text-slate-500 block">{t('امتیاز شما', 'Your Score')}</span>
          <span className="text-2xl font-black text-indigo-500 tabular-nums">{playerScore} / 5</span>
        </div>

        <div className="text-center px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300">
          <span>{t(`دست ${round} مسابقه`, `Round ${round}`)}</span>
        </div>

        <div className="text-left sm:text-left">
          <span className="text-xs text-slate-500 block">{t('امتیاز حریف', 'Bot Score')}</span>
          <span className="text-2xl font-black text-rose-500 tabular-nums">{botScore} / 5</span>
        </div>
      </div>

      {/* Interactive Match Stage */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm text-center space-y-6">
        <div className="space-y-1">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 inline-block">
            {role === 'guesser'
              ? t('شما حدس‌زننده هستید: گل در کدام مشت است؟', 'You are Guessing: In which fist is the Gol?')
              : t('شما گل را پنهان می‌کنید: گل را در کدام دست می‌گذارید؟', 'You are Hiding: In which fist do you hide the Gol?')}
          </span>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white pt-2">
            {gameOver
              ? playerScore >= 5
                ? t('پیروزی نهایی! شما قهرمان این دست گل یا پوچ شدید! 🏆', 'Grand Victory! You won the match! 🏆')
                : t('حریف ۵ امتیاز را تکمیل کرد و برنده شد! 🤖', 'Opponent reached 5 points! 🤖')
              : role === 'guesser'
              ? t('یکی از دو مشت حریف را انتخاب کنید', 'Select one of the opponent\'s fists')
              : t('دست خود را برای بلوف زدن و مخفی‌سازی انتخاب کنید', 'Select your hand to hide the Gol')}
          </h2>
        </div>

        {/* Two Fists Interactive View */}
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto pt-2">
          {/* Left Fist */}
          <button
            onClick={() => (role === 'guesser' ? handlePlayerGuess('left') : handlePlayerHide('left'))}
            disabled={revealed || gameOver}
            className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center justify-center space-y-3 ${
              revealed && ((role === 'guesser' && botHiddenHand === 'left') || (role === 'hider'))
                ? 'border-amber-400 bg-amber-500/10'
                : 'border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 bg-slate-50 dark:bg-slate-800/40 hover:scale-105'
            }`}
          >
            <div className="text-5xl">
              {revealed
                ? (role === 'guesser' && botHiddenHand === 'left')
                  ? '🌸'
                  : '✋'
                : '✊'}
            </div>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {t('مشت چپ', 'Left Fist')}
            </span>
          </button>

          {/* Right Fist */}
          <button
            onClick={() => (role === 'guesser' ? handlePlayerGuess('right') : handlePlayerHide('right'))}
            disabled={revealed || gameOver}
            className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center justify-center space-y-3 ${
              revealed && ((role === 'guesser' && botHiddenHand === 'right') || (role === 'hider'))
                ? 'border-amber-400 bg-amber-500/10'
                : 'border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 bg-slate-50 dark:bg-slate-800/40 hover:scale-105'
            }`}
          >
            <div className="text-5xl">
              {revealed
                ? (role === 'guesser' && botHiddenHand === 'right')
                  ? '🌸'
                  : '✋'
                : '✊'}
            </div>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {t('مشت راست', 'Right Fist')}
            </span>
          </button>
        </div>

        {/* Round Feedback and Next Button */}
        {roundResult && (
          <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 space-y-3">
            <p>{roundResult}</p>
            {!gameOver && (
              <button
                onClick={handleNextTurn}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
              >
                {t('نوبت بعدی', 'Next Round')}
              </button>
            )}
          </div>
        )}

        {gameOver && (
          <div className="pt-2">
            <button
              onClick={handleResetGame}
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl text-sm font-bold shadow-lg transition-all"
            >
              {t('شروع بازی جدید', 'Play Again')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

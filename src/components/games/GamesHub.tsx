import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { GameMetadata, GameId } from '../../types';
import { gamesList } from '../../data/gamesData';
import { ConnectFourGame } from './ConnectFourGame';
import { DotsAndBoxesGame } from './DotsAndBoxesGame';
import { GolPoochGame } from './GolPoochGame';
import { TicTacToeGame } from './TicTacToeGame';
import { ChessGame } from './ChessGame';
import { BattleshipGame } from './BattleshipGame';
import {
  Gamepad2,
  Bot,
  Globe,
  Users,
  Clock,
  Coins,
  Zap,
  Play,
  ArrowRight,
  Sparkles,
  Layers,
  Search,
} from 'lucide-react';

export const GamesHub: React.FC = () => {
  const { t, spendHeart } = useApp();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedGame, setSelectedGame] = useState<GameMetadata | null>(null);
  const [activePlaySession, setActivePlaySession] = useState<{
    gameId: GameId;
    mode: 'bot' | 'online' | 'room';
    roomCode?: string;
  } | null>(null);

  const [customRoomCode, setCustomRoomCode] = useState('');

  const filteredGames =
    activeCategory === 'all' ? gamesList : gamesList.filter((g) => g.category === activeCategory);

  // If a game is actively running, render its component
  if (activePlaySession) {
    const handleBack = () => setActivePlaySession(null);

    if (activePlaySession.gameId === 'connect4') {
      return <ConnectFourGame onBack={handleBack} mode={activePlaySession.mode} roomCode={activePlaySession.roomCode} />;
    }
    if (activePlaySession.gameId === 'dots_and_boxes') {
      return <DotsAndBoxesGame onBack={handleBack} mode={activePlaySession.mode} roomCode={activePlaySession.roomCode} />;
    }
    if (activePlaySession.gameId === 'gol_pooch') {
      return <GolPoochGame onBack={handleBack} mode={activePlaySession.mode} roomCode={activePlaySession.roomCode} />;
    }
    if (activePlaySession.gameId === 'tictactoe') {
      return <TicTacToeGame onBack={handleBack} mode={activePlaySession.mode} roomCode={activePlaySession.roomCode} />;
    }
    if (activePlaySession.gameId === 'chess') {
      return <ChessGame onBack={handleBack} mode={activePlaySession.mode} roomCode={activePlaySession.roomCode} />;
    }
    if (activePlaySession.gameId === 'battleship') {
      return <BattleshipGame onBack={handleBack} />;
    }

    // Fallback default to Connect 4 or Tic Tac Toe
    return <ConnectFourGame onBack={handleBack} mode={activePlaySession.mode} roomCode={activePlaySession.roomCode} />;
  }

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-8">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-cyan-950 border border-slate-800 text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400">
          <Gamepad2 className="w-4 h-4" />
          <span>{t('باشگاه بازی‌های استراتژیک و چندنفره', 'Multiplayer & Strategy Gaming Club')}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">
          {t('بازی‌های تخته‌ای، کارتی و مهارتی', 'Board, Card & Tactical Games')}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
          {t(
            'بازی با قوانین واقعی؛ امکان تمرین با ربات‌های هوشمند، مسابقه آنلاین رندوم، یا ایجاد اتاق اختصاصی با رمز برای رقابت با همکلاسی‌ها و دوستان مدرسه.',
            'Genuine rules engines. Practice with AI bots, play random online matches, or generate private room codes for friends.'
          )}
        </p>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', labelFa: 'همه بازی‌ها', labelEn: 'All Games' },
          { id: 'strategy', labelFa: 'استراتژیک و فکری', labelEn: 'Strategy & Brain' },
          { id: 'group', labelFa: 'گروهی و حدسی', labelEn: 'Group & Bluff' },
          { id: 'board', labelFa: 'تخته‌ای و خانوادگی', labelEn: 'Board & Family' },
          { id: 'card', labelFa: 'کارتی (اونو)', labelEn: 'Cards' },
          { id: 'skill', labelFa: 'مهارتی و ورزشی', labelEn: 'Skill' },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
              activeCategory === cat.id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t(cat.labelFa, cat.labelEn)}
          </button>
        ))}
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGames.map((game) => (
          <div
            key={game.id}
            className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm hover:border-indigo-500/50 hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  {game.category === 'strategy'
                    ? t('استراتژی', 'Strategy')
                    : game.category === 'group'
                    ? t('گروهی', 'Group')
                    : game.category === 'board'
                    ? t('تخته‌ای', 'Board')
                    : game.category === 'card'
                    ? t('کارتی', 'Card')
                    : t('مهارتی', 'Skill')}
                </span>

                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="tabular-nums font-mono">{game.durationMin} min</span>
                </div>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {t(game.titleFa, game.titleEn)}
              </h3>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                {t(game.shortDescFa, game.shortDescEn)}
              </p>
            </div>

            {/* Bottom Strip */}
            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-amber-500 font-bold tabular-nums">
                  <Coins className="w-3.5 h-3.5" />
                  <span>+{game.coinReward}</span>
                </span>
                <span className="flex items-center gap-1 text-indigo-500 font-bold tabular-nums">
                  <Zap className="w-3.5 h-3.5" />
                  <span>+{game.xpReward} XP</span>
                </span>
              </div>

              <button
                onClick={() => setSelectedGame(game)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t('انتخاب مود', 'Play')}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mode Selection Modal */}
      {selectedGame && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {t(selectedGame.titleFa, selectedGame.titleEn)}
                </h3>
                <span className="text-xs text-slate-500">{t('انتخاب نحوه مسابقه', 'Select Game Mode')}</span>
              </div>
              <button
                onClick={() => setSelectedGame(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            {/* Rules preview */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <span className="font-bold text-slate-900 dark:text-white block">{t('قوانین بازی:', 'Rules:')}</span>
              {(t(selectedGame.rulesFa.join(' '), selectedGame.rulesEn.join(' ')))}
            </div>

            {/* 3 Game Modes (Required by prompt) */}
            <div className="space-y-2.5">
              {/* 1. Bot Mode */}
              <button
                onClick={() => {
                  if (!spendHeart()) {
                    alert(t('قلب کافی ندارید. منتظر بازیابی قلب یا شارژ آن با سکه باشید.', 'Not enough hearts. Wait for regeneration or refill with coins.'));
                    return;
                  }
                  setActivePlaySession({ gameId: selectedGame.id, mode: 'bot' });
                  setSelectedGame(null);
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all text-right"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {t('بازی با ربات هوشمند', 'Play vs AI Bot')}
                    </h4>
                    <p className="text-[11px] text-slate-500">{t('تمرین انفرادی بدون نیاز به انتظار حریف', 'Instant solo practice')}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
              </button>

              {/* 2. Random Online Opponent */}
              <button
                onClick={() => {
                  if (!spendHeart()) {
                    alert(t('قلب کافی ندارید. منتظر بازیابی قلب یا شارژ آن با سکه باشید.', 'Not enough hearts. Wait for regeneration or refill with coins.'));
                    return;
                  }
                  setActivePlaySession({ gameId: selectedGame.id, mode: 'online' });
                  setSelectedGame(null);
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:border-cyan-500 hover:bg-cyan-500/5 transition-all text-right"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {t('جستجوی حریف تصادفی آنلاین', 'Random Online Opponent')}
                    </h4>
                    <p className="text-[11px] text-slate-500">{t('اتصال به دانش‌آموزان آنلاین سراسر کشور', 'Matchmaking with online peers')}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
              </button>

              {/* 3. Private Room / Invite Friends */}
              <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {t('اتاق اختصاصی و دعوت دوستان', 'Private Room & Friends')}
                    </h4>
                    <p className="text-[11px] text-slate-500">{t('ورود با کد اتاق یا ساخت بازی دوستانه', 'Join with room code or create new')}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder={t('کد اتاق (مثلاً ۴۵۲۱)', 'Room Code (e.g. 4521)')}
                    value={customRoomCode}
                    onChange={(e) => setCustomRoomCode(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <button
                    onClick={() => {
                      const code = customRoomCode || Math.floor(1000 + Math.random() * 9000).toString();
                      if (!spendHeart()) {
                        alert(t('قلب کافی ندارید. منتظر بازیابی قلب یا شارژ آن با سکه باشید.', 'Not enough hearts. Wait for regeneration or refill with coins.'));
                        return;
                      }
                      setActivePlaySession({ gameId: selectedGame.id, mode: 'room', roomCode: code });
                      setSelectedGame(null);
                    }}
                    className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    {t('ورود / ساخت', 'Join/Create')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

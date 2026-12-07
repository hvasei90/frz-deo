import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { RotateCcw, Bot, Globe, Users, ArrowLeft } from 'lucide-react';

export const TicTacToeGame: React.FC<{
  onBack: () => void;
  mode: 'bot' | 'online' | 'room';
  roomCode?: string;
}> = ({ onBack, mode, roomCode }) => {
  const { addCoins, addXp, addLeaguePoints, t } = useApp();

  const [board, setBoard] = useState<('X' | 'O' | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X'); // X is Player, O is Bot/Opponent
  const [winner, setWinner] = useState<'X' | 'O' | 'draw' | null>(null);
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [isBotThinking, setIsBotThinking] = useState(false);

  const winningCombos = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  const checkWinner = (grid: ('X' | 'O' | null)[]) => {
    for (const combo of winningCombos) {
      const [a, b, c] = combo;
      if (grid[a] && grid[a] === grid[b] && grid[a] === grid[c]) {
        return { winner: grid[a], line: combo };
      }
    }
    if (grid.every((cell) => cell !== null)) {
      return { winner: 'draw' as const, line: [] };
    }
    return null;
  };

  const handleCellClick = (index: number) => {
    if (board[index] || winner || isBotThinking) return;
    if (turn !== 'X' && mode === 'bot') return;

    makeMove(index, 'X');
  };

  const makeMove = (index: number, player: 'X' | 'O', sourceBoard: ('X' | 'O' | null)[] = board) => {
    if (sourceBoard[index] || winner) return;
    const newBoard = [...sourceBoard];
    newBoard[index] = player;
    setBoard(newBoard);
    soundFx.move();

    const result = checkWinner(newBoard);
    if (result) {
      setWinner(result.winner);
      setWinningLine(result.line);
      if (result.winner === 'X') {
        soundFx.win();
        confetti({ particleCount: 60, spread: 50 });
        addCoins(20);
        addXp(15);
        addLeaguePoints(10);
      } else if (result.winner === 'O') {
        soundFx.wrong();
      }
    } else {
      const nextTurn = player === 'X' ? 'O' : 'X';
      setTurn(nextTurn);

      if (mode === 'bot' && nextTurn === 'O') {
        setIsBotThinking(true);
        setTimeout(() => {
          makeBotMove(newBoard);
        }, 500);
      }
    }
  };

  const makeBotMove = (currentBoard: ('X' | 'O' | null)[]) => {
    // 1. Try to win
    for (let i = 0; i < 9; i++) {
      if (!currentBoard[i]) {
        const candidate = [...currentBoard];
        candidate[i] = 'O';
        if (checkWinner(candidate)?.winner === 'O') {
          makeMove(i, 'O', currentBoard);
          setIsBotThinking(false);
          return;
        }
      }
    }

    // 2. Block X
    for (let i = 0; i < 9; i++) {
      if (!currentBoard[i]) {
        const candidate = [...currentBoard];
        candidate[i] = 'X';
        if (checkWinner(candidate)?.winner === 'X') {
          makeMove(i, 'O', currentBoard);
          setIsBotThinking(false);
          return;
        }
      }
    }

    // 3. Take center if available
    if (!currentBoard[4]) {
      makeMove(4, 'O', currentBoard);
      setIsBotThinking(false);
      return;
    }

    // 4. Take random available
    const empties = currentBoard.map((val, idx) => (val === null ? idx : null)).filter((v) => v !== null) as number[];
    if (empties.length > 0) {
      const pick = empties[Math.floor(Math.random() * empties.length)];
      makeMove(pick, 'O', currentBoard);
    }
    setIsBotThinking(false);
  };

  const handleReset = () => {
    setBoard(Array(9).fill(null));
    setTurn('X');
    setWinner(null);
    setWinningLine([]);
    setIsBotThinking(false);
    soundFx.tap();
  };

  return (
    <div className="max-w-md mx-auto py-6 px-4 space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t('فهرست بازی‌ها', 'Games')}</span>
        </button>

        <span className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 font-bold flex items-center gap-1">
          <Bot className="w-3.5 h-3.5" />
          <span>{t('دوز کلاسیک ۳×۳', 'Tic-Tac-Toe')}</span>
        </span>

        <button
          onClick={handleReset}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Status Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-base font-black text-indigo-500">X</span>
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {winner
              ? winner === 'draw'
                ? t('مساوی شد!', 'Draw!')
                : winner === 'X'
                ? t('شما بردید! 🏆', 'You Won! 🏆')
                : t('ربات برد! 🤖', 'Bot Won! 🤖')
              : isBotThinking
              ? t('ربات در حال تصمیم‌گیری...', 'Thinking...')
              : turn === 'X'
              ? t('نوبت شما (X)', 'Your turn (X)')
              : t('نوبت ربات (O)', 'Bot turn (O)')}
          </span>
        </div>

        {winner && (
          <button
            onClick={handleReset}
            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            {t('دست جدید', 'Restart')}
          </button>
        )}
      </div>

      {/* 3x3 Grid */}
      <div className="grid grid-cols-3 gap-3 bg-slate-100 dark:bg-slate-900/60 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-inner">
        {board.map((cell, idx) => {
          const isWinningCell = winningLine.includes(idx);
          return (
            <button
              key={idx}
              onClick={() => handleCellClick(idx)}
              disabled={!!cell || !!winner || isBotThinking}
              className={`aspect-square rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center text-4xl sm:text-5xl font-black transition-all hover:scale-105 ${
                cell === 'X' ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-500'
              } ${isWinningCell ? 'bg-emerald-500/20 border-emerald-500 animate-bounce' : ''}`}
            >
              {cell}
            </button>
          );
        })}
      </div>
    </div>
  );
};

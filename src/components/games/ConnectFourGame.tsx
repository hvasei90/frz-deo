import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { RotateCcw, Bot, Users, Globe, ArrowLeft, Trophy } from 'lucide-react';

type Cell = 'red' | 'yellow' | null;

export const ConnectFourGame: React.FC<{ onBack: () => void; mode: 'bot' | 'online' | 'room'; roomCode?: string }> = ({
  onBack,
  mode,
  roomCode,
}) => {
  const { addCoins, addXp, addLeaguePoints, t } = useApp();

  const ROWS = 6;
  const COLS = 7;

  const [board, setBoard] = useState<Cell[][]>(
    Array(ROWS)
      .fill(null)
      .map(() => Array(COLS).fill(null))
  );
  const [turn, setTurn] = useState<'red' | 'yellow'>('red'); // 'red' is player, 'yellow' is bot/opponent
  const [winner, setWinner] = useState<'red' | 'yellow' | 'draw' | null>(null);
  const [winningCells, setWinningCells] = useState<[number, number][]>([]);
  const [isBotThinking, setIsBotThinking] = useState(false);

  const checkWinner = (grid: Cell[][]): { winner: 'red' | 'yellow' | 'draw' | null; cells: [number, number][] } => {
    // Horizontal check
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS - 3; c++) {
        const color = grid[r][c];
        if (color && color === grid[r][c + 1] && color === grid[r][c + 2] && color === grid[r][c + 3]) {
          return { winner: color, cells: [[r, c], [r, c + 1], [r, c + 2], [r, c + 3]] };
        }
      }
    }

    // Vertical check
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS - 3; r++) {
        const color = grid[r][c];
        if (color && color === grid[r + 1][c] && color === grid[r + 2][c] && color === grid[r + 3][c]) {
          return { winner: color, cells: [[r, c], [r + 1, c], [r + 2, c], [r + 3, c]] };
        }
      }
    }

    // Diagonal down-right (\)
    for (let r = 0; r < ROWS - 3; r++) {
      for (let c = 0; c < COLS - 3; c++) {
        const color = grid[r][c];
        if (color && color === grid[r + 1][c + 1] && color === grid[r + 2][c + 2] && color === grid[r + 3][c + 3]) {
          return { winner: color, cells: [[r, c], [r + 1, c + 1], [r + 2, c + 2], [r + 3, c + 3]] };
        }
      }
    }

    // Diagonal up-right (/)
    for (let r = 3; r < ROWS; r++) {
      for (let c = 0; c < COLS - 3; c++) {
        const color = grid[r][c];
        if (color && color === grid[r - 1][c + 1] && color === grid[r - 2][c + 2] && color === grid[r - 3][c + 3]) {
          return { winner: color, cells: [[r, c], [r - 1, c + 1], [r - 2, c + 2], [r - 3, c + 3]] };
        }
      }
    }

    // Draw check
    const isFull = grid.every((row) => row.every((c) => c !== null));
    if (isFull) return { winner: 'draw', cells: [] };

    return { winner: null, cells: [] };
  };

  const dropDisc = (colIndex: number, player: 'red' | 'yellow', sourceBoard: Cell[][] = board) => {
    // Find lowest empty row in this column
    let emptyRow = -1;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!sourceBoard[r][colIndex]) {
        emptyRow = r;
        break;
      }
    }

    if (emptyRow === -1) return false;

    const newBoard = sourceBoard.map((row) => [...row]);
    newBoard[emptyRow][colIndex] = player;
    setBoard(newBoard);
    soundFx.move();

    const result = checkWinner(newBoard);
    if (result.winner) {
      setWinner(result.winner);
      setWinningCells(result.cells);
      if (result.winner === 'red') {
        soundFx.win();
        confetti({ particleCount: 70, spread: 60 });
        addCoins(30);
        addXp(25);
        addLeaguePoints(15);
      } else {
        soundFx.wrong();
      }
    } else {
      const nextTurn = player === 'red' ? 'yellow' : 'red';
      setTurn(nextTurn);

      if (mode === 'bot' && nextTurn === 'yellow') {
        // Trigger bot AI move
        setIsBotThinking(true);
        setTimeout(() => {
          makeBotMove(newBoard);
        }, 600);
      }
    }

    return true;
  };

  const makeBotMove = (currentGrid: Cell[][]) => {
    // 1. Check if bot can win immediately
    for (let c = 0; c < COLS; c++) {
      let r = -1;
      for (let row = ROWS - 1; row >= 0; row--) {
        if (!currentGrid[row][c]) {
          r = row;
          break;
        }
      }
      if (r !== -1) {
        const candidate = currentGrid.map((row) => [...row]);
        candidate[r][c] = 'yellow';
        const win = checkWinner(candidate);
        if (win.winner === 'yellow') {
          dropDisc(c, 'yellow', currentGrid);
          setIsBotThinking(false);
          return;
        }
      }
    }

    // 2. Block player if player can win next move
    for (let c = 0; c < COLS; c++) {
      let r = -1;
      for (let row = ROWS - 1; row >= 0; row--) {
        if (!currentGrid[row][c]) {
          r = row;
          break;
        }
      }
      if (r !== -1) {
        const candidate = currentGrid.map((row) => [...row]);
        candidate[r][c] = 'red';
        const win = checkWinner(candidate);
        if (win.winner === 'red') {
          dropDisc(c, 'yellow', currentGrid);
          setIsBotThinking(false);
          return;
        }
      }
    }

    // 3. Otherwise choose center or random valid column
    const validCols = [];
    for (let c = 0; c < COLS; c++) {
      if (!currentGrid[0][c]) validCols.push(c);
    }

    // Prefer center column 3
    let chosenCol = 3;
    if (validCols.includes(3) && Math.random() > 0.3) {
      chosenCol = 3;
    } else {
      chosenCol = validCols[Math.floor(Math.random() * validCols.length)];
    }

    dropDisc(chosenCol, 'yellow', currentGrid);
    setIsBotThinking(false);
  };

  const handleColumnClick = (colIndex: number) => {
    if (winner || isBotThinking) return;
    if (turn !== 'red' && mode === 'bot') return;
    dropDisc(colIndex, turn);
  };

  const handleReset = () => {
    setBoard(
      Array(ROWS)
        .fill(null)
        .map(() => Array(COLS).fill(null))
    );
    setTurn('red');
    setWinner(null);
    setWinningCells([]);
    setIsBotThinking(false);
    soundFx.tap();
  };

  return (
    <div className="max-w-2xl mx-auto py-6 px-4 space-y-6">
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
          {mode === 'bot' && (
            <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 font-bold">
              <Bot className="w-3.5 h-3.5" />
              <span>{t('بازی با ربات هوشمند', 'Playing vs Bot')}</span>
            </span>
          )}
          {mode === 'online' && (
            <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-500 font-bold">
              <Globe className="w-3.5 h-3.5" />
              <span>{t('مسابقه تصادفی آنلاین', 'Random Match')}</span>
            </span>
          )}
          {mode === 'room' && (
            <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-500 font-bold">
              <Users className="w-3.5 h-3.5" />
              <span>{t(`اتاق: ${roomCode || '8492'}`, `Room: ${roomCode || '8492'}`)}</span>
            </span>
          )}
        </div>

        <button
          onClick={handleReset}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors"
          title={t('شروع مجدد', 'Restart')}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Turn & Status Indicator */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <div
            className={`w-4 h-4 rounded-full ${
              turn === 'red' ? 'bg-rose-500 ring-4 ring-rose-500/20' : 'bg-amber-400 ring-4 ring-amber-400/20'
            }`}
          />
          <span className="text-sm font-bold text-slate-900 dark:text-white">
            {winner
              ? winner === 'draw'
                ? t('بازی مساوی شد!', 'Game Drawn!')
                : winner === 'red'
                ? t('شما برنده شدید! 🏆', 'You Won! 🏆')
                : t('حریف برنده شد! 🤖', 'Opponent Won! 🤖')
              : isBotThinking
              ? t('ربات در حال محاسبه حرکت...', 'Bot is thinking...')
              : turn === 'red'
              ? t('نوبت شماست (مهره قرمز)', 'Your Turn (Red)')
              : t('نوبت حریف است (مهره زرد)', 'Opponent\'s Turn (Yellow)')}
          </span>
        </div>

        {winner && (
          <button
            onClick={handleReset}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
          >
            {t('دست جدید', 'Play Again')}
          </button>
        )}
      </div>

      {/* Connect Four Grid */}
      <div className="bg-blue-600 dark:bg-blue-700 p-4 sm:p-6 rounded-3xl shadow-2xl border-4 border-blue-700 dark:border-blue-800 flex flex-col items-center">
        {/* Drop Column Buttons */}
        <div className="grid grid-cols-7 gap-2 sm:gap-3 w-full max-w-md mb-2">
          {Array.from({ length: COLS }).map((_, c) => (
            <button
              key={c}
              onClick={() => handleColumnClick(c)}
              disabled={!!winner || isBotThinking}
              className="h-8 rounded-lg hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-colors"
              title={t(`انداختن مهره در ستون ${c + 1}`, `Drop in column ${c + 1}`)}
            >
              ▼
            </button>
          ))}
        </div>

        {/* Board Cells */}
        <div className="grid grid-cols-7 gap-2 sm:gap-3 w-full max-w-md bg-blue-800 dark:bg-blue-900/80 p-3 sm:p-4 rounded-2xl shadow-inner">
          {board.map((row, r) =>
            row.map((cell, c) => {
              const isWinning = winningCells.some(([wr, wc]) => wr === r && wc === c);

              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleColumnClick(c)}
                  disabled={!!winner || isBotThinking}
                  className="aspect-square w-full rounded-full bg-slate-900/60 shadow-inner flex items-center justify-center transition-transform hover:scale-105 relative overflow-hidden"
                >
                  {cell === 'red' && (
                    <div
                      className={`w-full h-full rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-md ${
                        isWinning ? 'animate-bounce ring-4 ring-white' : ''
                      }`}
                    />
                  )}
                  {cell === 'yellow' && (
                    <div
                      className={`w-full h-full rounded-full bg-gradient-to-br from-amber-300 to-amber-500 shadow-md ${
                        isWinning ? 'animate-bounce ring-4 ring-white' : ''
                      }`}
                    />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { RotateCcw, Bot, Globe, Users, ArrowLeft } from 'lucide-react';

interface DotsAndBoxesProps {
  onBack: () => void;
  mode: 'bot' | 'online' | 'room';
  roomCode?: string;
}

export const DotsAndBoxesGame: React.FC<DotsAndBoxesProps> = ({ onBack, mode, roomCode }) => {
  const { addCoins, addXp, addLeaguePoints, t } = useApp();

  const GRID_SIZE = 3; // 3x3 boxes = 4x4 dots

  // Horizontal lines: (GRID_SIZE + 1) rows, GRID_SIZE cols
  const [hLines, setHLines] = useState<boolean[][]>(
    Array(GRID_SIZE + 1)
      .fill(null)
      .map(() => Array(GRID_SIZE).fill(false))
  );

  // Vertical lines: GRID_SIZE rows, (GRID_SIZE + 1) cols
  const [vLines, setVLines] = useState<boolean[][]>(
    Array(GRID_SIZE)
      .fill(null)
      .map(() => Array(GRID_SIZE + 1).fill(false))
  );

  // Box owners: GRID_SIZE x GRID_SIZE
  const [boxes, setBoxes] = useState<('P1' | 'P2' | null)[][]>(
    Array(GRID_SIZE)
      .fill(null)
      .map(() => Array(GRID_SIZE).fill(null))
  );

  const [turn, setTurn] = useState<'P1' | 'P2'>('P1'); // P1 is player, P2 is Bot / Opponent
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isBotThinking, setIsBotThinking] = useState(false);

  const handleLineClick = (type: 'h' | 'v', r: number, c: number) => {
    if (gameOver || isBotThinking) return;
    if (mode === 'bot' && turn === 'P2') return;

    if (type === 'h' && hLines[r][c]) return;
    if (type === 'v' && vLines[r][c]) return;

    applyLine(type, r, c, turn);
  };

  const applyLine = (type: 'h' | 'v', r: number, c: number, player: 'P1' | 'P2', sourceH: boolean[][] = hLines, sourceV: boolean[][] = vLines, sourceBoxes: ('P1' | 'P2' | null)[][] = boxes, sourceP1 = p1Score, sourceP2 = p2Score) => {
    const nextH = sourceH.map((row) => [...row]);
    const nextV = sourceV.map((row) => [...row]);
    const nextBoxes = sourceBoxes.map((row) => [...row]);

    if (type === 'h') nextH[r][c] = true;
    if (type === 'v') nextV[r][c] = true;

    soundFx.move();

    // Check if any box was just completed by this line!
    let boxesCompleted = 0;
    for (let boxR = 0; boxR < GRID_SIZE; boxR++) {
      for (let boxC = 0; boxC < GRID_SIZE; boxC++) {
        if (!nextBoxes[boxR][boxC]) {
          const top = nextH[boxR][boxC];
          const bottom = nextH[boxR + 1][boxC];
          const left = nextV[boxR][boxC];
          const right = nextV[boxR][boxC + 1];

          if (top && bottom && left && right) {
            nextBoxes[boxR][boxC] = player;
            boxesCompleted++;
          }
        }
      }
    }

    setHLines(nextH);
    setVLines(nextV);
    setBoxes(nextBoxes);

    const newP1Score = sourceP1 + (player === 'P1' ? boxesCompleted : 0);
    const newP2Score = sourceP2 + (player === 'P2' ? boxesCompleted : 0);
    setP1Score(newP1Score);
    setP2Score(newP2Score);

    // Check if all boxes are claimed
    const totalBoxes = GRID_SIZE * GRID_SIZE;
    if (newP1Score + newP2Score >= totalBoxes) {
      setGameOver(true);
      if (newP1Score > newP2Score) {
        soundFx.win();
        confetti({ particleCount: 70, spread: 60 });
        addCoins(35);
        addXp(30);
        addLeaguePoints(15);
      } else {
        soundFx.wrong();
      }
      return;
    }

    // Rule: Completing a box gives you an EXTRA TURN!
    if (boxesCompleted > 0) {
      soundFx.correct();
      // Keep turn as same player
      if (player === 'P2' && mode === 'bot') {
        setIsBotThinking(true);
        setTimeout(() => triggerBotTurn(nextH, nextV, nextBoxes, newP1Score, newP2Score), 600);
      }
    } else {
      const nextTurn = player === 'P1' ? 'P2' : 'P1';
      setTurn(nextTurn);

      if (nextTurn === 'P2' && mode === 'bot') {
        setIsBotThinking(true);
        setTimeout(() => triggerBotTurn(nextH, nextV, nextBoxes, newP1Score, newP2Score), 600);
      }
    }
  };

  const triggerBotTurn = (
    currentH: boolean[][],
    currentV: boolean[][],
    currentBoxes: ('P1' | 'P2' | null)[][],
    _p1: number,
    _p2: number
  ) => {
    // 1. Look for any 3-sided box to complete immediately
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (!currentBoxes[r][c]) {
          const sides = [
            { type: 'h', r: r, c: c, filled: currentH[r][c] },
            { type: 'h', r: r + 1, c: c, filled: currentH[r + 1][c] },
            { type: 'v', r: r, c: c, filled: currentV[r][c] },
            { type: 'v', r: r, c: c + 1, filled: currentV[r][c + 1] },
          ];
          const emptySides = sides.filter((s) => !s.filled);
          if (emptySides.length === 1) {
            const pick = emptySides[0];
            applyLine(pick.type as 'h' | 'v', pick.r, pick.c, 'P2', currentH, currentV, currentBoxes, _p1, _p2);
            setIsBotThinking(false);
            return;
          }
        }
      }
    }

    // 2. Otherwise pick any line that doesn't give away a box (has fewer than 2 sides filled)
    const availableLines: { type: 'h' | 'v'; r: number; c: number }[] = [];
    for (let r = 0; r <= GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (!currentH[r][c]) availableLines.push({ type: 'h', r, c });
      }
    }
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c <= GRID_SIZE; c++) {
        if (!currentV[r][c]) availableLines.push({ type: 'v', r, c });
      }
    }

    if (availableLines.length > 0) {
      const choice = availableLines[Math.floor(Math.random() * availableLines.length)];
      applyLine(choice.type, choice.r, choice.c, 'P2', currentH, currentV, currentBoxes, _p1, _p2);
    }
    setIsBotThinking(false);
  };

  const handleRestart = () => {
    setHLines(
      Array(GRID_SIZE + 1)
        .fill(null)
        .map(() => Array(GRID_SIZE).fill(false))
    );
    setVLines(
      Array(GRID_SIZE)
        .fill(null)
        .map(() => Array(GRID_SIZE + 1).fill(false))
    );
    setBoxes(
      Array(GRID_SIZE)
        .fill(null)
        .map(() => Array(GRID_SIZE).fill(null))
    );
    setTurn('P1');
    setP1Score(0);
    setP2Score(0);
    setGameOver(false);
    setIsBotThinking(false);
    soundFx.tap();
  };

  return (
    <div className="max-w-xl mx-auto py-6 px-4 space-y-6">
      {/* Top Header */}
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
              <span>{t('بازی نقطه و خط با ربات', 'Dots & Boxes vs Bot')}</span>
            </span>
          )}
          {mode === 'online' && (
            <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-500 font-bold">
              <Globe className="w-3.5 h-3.5" />
              <span>{t('آنلاین تصادفی', 'Online Match')}</span>
            </span>
          )}
          {mode === 'room' && (
            <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-500 font-bold">
              <Users className="w-3.5 h-3.5" />
              <span>{t(`اتاق: ${roomCode || '4201'}`, `Room: ${roomCode || '4201'}`)}</span>
            </span>
          )}
        </div>

        <button
          onClick={handleRestart}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Scoreboard Card */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-full bg-indigo-500" />
          <div className="text-right sm:text-right">
            <span className="text-xs text-slate-500 block">{t('امتیاز شما', 'Your Score')}</span>
            <span className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{p1Score}</span>
          </div>
        </div>

        <div className="text-center px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300">
          {gameOver ? (
            <span className="text-indigo-500">
              {p1Score > p2Score ? t('شما برنده شدید! 🏆', 'You Won! 🏆') : p2Score > p1Score ? t('حریف برنده شد! 🤖', 'Bot Won! 🤖') : t('مساوی!', 'Tie!')}
            </span>
          ) : (
            <span>
              {turn === 'P1' ? t('نوبت شماست (آبی)', 'Your Turn (Blue)') : t('نوبت ربات است (قرمز)', 'Bot\'s Turn (Red)')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="text-left sm:text-left">
            <span className="text-xs text-slate-500 block">{t('حریف', 'Opponent')}</span>
            <span className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{p2Score}</span>
          </div>
          <div className="w-3.5 h-3.5 rounded-full bg-rose-500" />
        </div>
      </div>

      {/* Dots and Boxes Playing Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col items-center select-none">
        <div className="space-y-0">
          {Array.from({ length: GRID_SIZE }).map((_, r) => (
            <React.Fragment key={`row-${r}`}>
              {/* Row with Dots & Horizontal Lines */}
              <div className="flex items-center">
                {Array.from({ length: GRID_SIZE }).map((_, c) => (
                  <React.Fragment key={`h-cell-${r}-${c}`}>
                    {/* Dot */}
                    <div className="w-4 h-4 rounded-full bg-slate-800 dark:bg-slate-200 shrink-0 shadow-sm z-10" />

                    {/* Horizontal Line Segment */}
                    <button
                      onClick={() => handleLineClick('h', r, c)}
                      disabled={hLines[r][c] || gameOver || isBotThinking}
                      className={`h-2.5 w-16 sm:w-20 rounded-full transition-all ${
                        hLines[r][c]
                          ? 'bg-indigo-600 dark:bg-indigo-500 shadow-sm'
                          : 'bg-slate-200 dark:bg-slate-800 hover:bg-indigo-300 dark:hover:bg-indigo-900/60'
                      }`}
                    />
                  </React.Fragment>
                ))}
                {/* Last Dot on this row */}
                <div className="w-4 h-4 rounded-full bg-slate-800 dark:bg-slate-200 shrink-0 shadow-sm z-10" />
              </div>

              {/* Row with Vertical Lines & Box Interiors */}
              <div className="flex items-center h-16 sm:h-20">
                {Array.from({ length: GRID_SIZE }).map((_, c) => (
                  <React.Fragment key={`v-cell-${r}-${c}`}>
                    {/* Vertical Line */}
                    <button
                      onClick={() => handleLineClick('v', r, c)}
                      disabled={vLines[r][c] || gameOver || isBotThinking}
                      className={`w-2.5 h-full rounded-full transition-all ${
                        vLines[r][c]
                          ? 'bg-indigo-600 dark:bg-indigo-500 shadow-sm'
                          : 'bg-slate-200 dark:bg-slate-800 hover:bg-indigo-300 dark:hover:bg-indigo-900/60'
                      }`}
                    />

                    {/* Box Interior (Owner indicator) */}
                    <div
                      className={`w-16 sm:w-20 h-full flex items-center justify-center font-black text-lg transition-all ${
                        boxes[r][c] === 'P1'
                          ? 'bg-indigo-500/20 text-indigo-500 animate-scale'
                          : boxes[r][c] === 'P2'
                          ? 'bg-rose-500/20 text-rose-500 animate-scale'
                          : 'bg-transparent'
                      }`}
                    >
                      {boxes[r][c] ? (boxes[r][c] === 'P1' ? '★' : '◆') : ''}
                    </div>
                  </React.Fragment>
                ))}
                {/* Last Vertical Line on this row */}
                <button
                  onClick={() => handleLineClick('v', r, GRID_SIZE)}
                  disabled={vLines[r][GRID_SIZE] || gameOver || isBotThinking}
                  className={`w-2.5 h-full rounded-full transition-all ${
                    vLines[r][GRID_SIZE]
                      ? 'bg-indigo-600 dark:bg-indigo-500 shadow-sm'
                      : 'bg-slate-200 dark:bg-slate-800 hover:bg-indigo-300 dark:hover:bg-indigo-900/60'
                  }`}
                />
              </div>
            </React.Fragment>
          ))}

          {/* Bottommost Horizontal Row */}
          <div className="flex items-center">
            {Array.from({ length: GRID_SIZE }).map((_, c) => (
              <React.Fragment key={`h-bottom-${c}`}>
                <div className="w-4 h-4 rounded-full bg-slate-800 dark:bg-slate-200 shrink-0 shadow-sm z-10" />
                <button
                  onClick={() => handleLineClick('h', GRID_SIZE, c)}
                  disabled={hLines[GRID_SIZE][c] || gameOver || isBotThinking}
                  className={`h-2.5 w-16 sm:w-20 rounded-full transition-all ${
                    hLines[GRID_SIZE][c]
                      ? 'bg-indigo-600 dark:bg-indigo-500 shadow-sm'
                      : 'bg-slate-200 dark:bg-slate-800 hover:bg-indigo-300 dark:hover:bg-indigo-900/60'
                  }`}
                />
              </React.Fragment>
            ))}
            <div className="w-4 h-4 rounded-full bg-slate-800 dark:bg-slate-200 shrink-0 shadow-sm z-10" />
          </div>
        </div>
      </div>
    </div>
  );
};

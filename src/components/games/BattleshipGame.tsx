import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Crosshair, Shield } from 'lucide-react';

interface Ship {
  name: string;
  size: number;
  hits: number;
  coords: [number, number][];
}

const generateRandomFleet = (): { ships: Ship[]; grid: boolean[][] } => {
  const grid = Array(10)
    .fill(null)
    .map(() => Array(10).fill(false));
  const shipConfigs = [
    { name: 'ناو هواپیمابر', size: 5 },
    { name: 'ناو جنگی', size: 4 },
    { name: 'رزم‌ناو', size: 3 },
    { name: 'زیردریایی', size: 3 },
    { name: 'قایق اژدرافکن', size: 2 },
  ];

  const ships: Ship[] = [];

  for (const config of shipConfigs) {
    let placed = false;
    let attempts = 0;
    while (!placed && attempts < 100) {
      attempts++;
      const isHorizontal = Math.random() > 0.5;
      const r = Math.floor(Math.random() * (isHorizontal ? 10 : 10 - config.size));
      const c = Math.floor(Math.random() * (isHorizontal ? 10 - config.size : 10));

      const coords: [number, number][] = [];
      let canPlace = true;

      for (let i = 0; i < config.size; i++) {
        const nr = isHorizontal ? r : r + i;
        const nc = isHorizontal ? c + i : c;
        if (grid[nr][nc]) {
          canPlace = false;
          break;
        }
        coords.push([nr, nc]);
      }

      if (canPlace) {
        coords.forEach(([cr, cc]) => {
          grid[cr][cc] = true;
        });
        ships.push({
          name: config.name,
          size: config.size,
          hits: 0,
          coords,
        });
        placed = true;
      }
    }
  }

  return { ships, grid };
};

export const BattleshipGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { addCoins, addXp, addLeaguePoints, t } = useApp();

  const [fleetData, setFleetData] = useState(() => generateRandomFleet());
  const [shots, setShots] = useState<('hit' | 'miss' | null)[][]>(
    Array(10)
      .fill(null)
      .map(() => Array(10).fill(null))
  );
  const [ammo, setAmmo] = useState(35);
  const [sunkCount, setSunkCount] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const handleFire = (r: number, c: number) => {
    if (shots[r][c] || gameOver || ammo <= 0) return;

    const newShots = shots.map((row) => [...row]);
    const isHit = fleetData.grid[r][c];
    newShots[r][c] = isHit ? 'hit' : 'miss';
    setShots(newShots);

    const nextAmmo = ammo - 1;
    setAmmo(nextAmmo);

    if (isHit) {
      soundFx.win();
      // Check if ship is sunk
      let newlySunk = 0;
      const updatedShips = fleetData.ships.map((ship) => {
        const isThisShip = ship.coords.some(([sr, sc]) => sr === r && sc === c);
        if (isThisShip) {
          const hits = ship.hits + 1;
          if (hits === ship.size) newlySunk++;
          return { ...ship, hits };
        }
        return ship;
      });

      const totalSunk = sunkCount + newlySunk;
      setSunkCount(totalSunk);
      setFleetData({ ...fleetData, ships: updatedShips });

      if (totalSunk >= fleetData.ships.length) {
        setGameOver(true);
        setWon(true);
        confetti({ particleCount: 90, spread: 70 });
        addCoins(40);
        addXp(35);
        addLeaguePoints(20);
      }
    } else {
      soundFx.move();
      if (nextAmmo <= 0) {
        setGameOver(true);
        setWon(false);
        soundFx.wrong();
      }
    }
  };

  const handleRestart = () => {
    setFleetData(generateRandomFleet());
    setShots(
      Array(10)
        .fill(null)
        .map(() => Array(10).fill(null))
    );
    setAmmo(35);
    setSunkCount(0);
    setGameOver(false);
    setWon(false);
    soundFx.tap();
  };

  return (
    <div className="max-w-xl mx-auto py-6 px-4 space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t('بازگشت به فهرست بازی‌ها', 'Back to Games')}</span>
        </button>

        <span className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 font-bold flex items-center gap-1">
          <Crosshair className="w-3.5 h-3.5" />
          <span>{t('نبرد ناوهای دریایی (رادار)', 'Battleship Radar')}</span>
        </span>

        <button
          onClick={handleRestart}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Radar HUD Stats */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm text-xs font-bold">
        <div>
          <span className="text-slate-500 block">{t('مهمات باقی‌مانده', 'Remaining Torpedoes')}</span>
          <span className="text-lg font-black text-slate-900 dark:text-white tabular-nums">{ammo}</span>
        </div>

        <div className="text-center">
          <span className="text-slate-500 block">{t('ناوهای غرق‌شده', 'Ships Sunk')}</span>
          <span className="text-lg font-black text-rose-500 tabular-nums">
            {sunkCount} / {fleetData.ships.length}
          </span>
        </div>

        <div>
          {gameOver ? (
            <span className={won ? 'text-emerald-500 font-black' : 'text-rose-500 font-black'}>
              {won ? t('پیروزی! ناوگان دشمن منهدم شد 🏆', 'Victory! Fleet Sunk 🏆') : t('مهمات تمام شد! شکست ❌', 'Out of ammo! ❌')}
            </span>
          ) : (
            <span className="text-indigo-500">{t('رادار فعال - روی خانه شلیک کنید', 'Radar Active - Tap to Fire')}</span>
          )}
        </div>
      </div>

      {/* 10x10 Radar Grid */}
      <div className="bg-slate-950 p-4 sm:p-6 rounded-3xl border border-cyan-900/60 shadow-2xl flex flex-col items-center">
        <div className="grid grid-cols-10 gap-1 w-full max-w-sm aspect-square bg-slate-900/80 p-2 rounded-2xl border border-cyan-800/40">
          {shots.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                onClick={() => handleFire(r, c)}
                disabled={cell !== null || gameOver}
                className={`aspect-square rounded-md flex items-center justify-center text-xs transition-colors border border-cyan-900/20 ${
                  cell === 'hit'
                    ? 'bg-rose-600 text-white font-black animate-pulse'
                    : cell === 'miss'
                    ? 'bg-cyan-950/60 text-cyan-500'
                    : 'bg-slate-900 hover:bg-cyan-900/40'
                }`}
              >
                {cell === 'hit' ? '💥' : cell === 'miss' ? '•' : ''}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

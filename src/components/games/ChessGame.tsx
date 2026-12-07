import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Bot, Globe, Users } from 'lucide-react';

type PieceColor = 'w' | 'b';
type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

interface ChessPiece {
  color: PieceColor;
  type: PieceType;
}

type BoardState = (ChessPiece | null)[][];

const initialBoard = (): BoardState => {
  const b: BoardState = Array(8)
    .fill(null)
    .map(() => Array(8).fill(null));

  // Black pieces (top: row 0, 1)
  b[0] = [
    { color: 'b', type: 'r' },
    { color: 'b', type: 'n' },
    { color: 'b', type: 'b' },
    { color: 'b', type: 'q' },
    { color: 'b', type: 'k' },
    { color: 'b', type: 'b' },
    { color: 'b', type: 'n' },
    { color: 'b', type: 'r' },
  ];
  b[1] = Array(8)
    .fill(null)
    .map(() => ({ color: 'b', type: 'p' }));

  // White pieces (bottom: row 6, 7)
  b[6] = Array(8)
    .fill(null)
    .map(() => ({ color: 'w', type: 'p' }));
  b[7] = [
    { color: 'w', type: 'r' },
    { color: 'w', type: 'n' },
    { color: 'w', type: 'b' },
    { color: 'w', type: 'q' },
    { color: 'w', type: 'k' },
    { color: 'w', type: 'b' },
    { color: 'w', type: 'n' },
    { color: 'w', type: 'r' },
  ];

  return b;
};

const pieceSymbols: Record<PieceColor, Record<PieceType, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

export const ChessGame: React.FC<{
  onBack: () => void;
  mode: 'bot' | 'online' | 'room';
  roomCode?: string;
}> = ({ onBack, mode, roomCode }) => {
  const { addCoins, addXp, addLeaguePoints, t } = useApp();

  const [board, setBoard] = useState<BoardState>(initialBoard());
  const [turn, setTurn] = useState<PieceColor>('w'); // 'w' is White (Player), 'b' is Black (Bot/Opponent)
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [validMoves, setValidMoves] = useState<[number, number][]>([]);
  const [capturedWhite, setCapturedWhite] = useState<PieceType[]>([]);
  const [capturedBlack, setCapturedBlack] = useState<PieceType[]>([]);
  const [winner, setWinner] = useState<PieceColor | null>(null);
  const [isBotThinking, setIsBotThinking] = useState(false);

  // Generate legal moves for selected piece
  const getLegalMoves = (grid: BoardState, r: number, c: number): [number, number][] => {
    const piece = grid[r][c];
    if (!piece) return [];
    const moves: [number, number][] = [];
    const color = piece.color;
    const enemy = color === 'w' ? 'b' : 'w';

    const inBounds = (row: number, col: number) => row >= 0 && row < 8 && col >= 0 && col < 8;

    if (piece.type === 'p') {
      const dir = color === 'w' ? -1 : 1;
      // Step forward 1
      if (inBounds(r + dir, c) && !grid[r + dir][c]) {
        moves.push([r + dir, c]);
        // Initial 2-square step
        const startRow = color === 'w' ? 6 : 1;
        if (r === startRow && !grid[r + 2 * dir][c]) {
          moves.push([r + 2 * dir, c]);
        }
      }
      // Diagonal captures
      for (const dc of [-1, 1]) {
        if (inBounds(r + dir, c + dc) && grid[r + dir][c + dc]?.color === enemy) {
          moves.push([r + dir, c + dc]);
        }
      }
    } else if (piece.type === 'n') {
      const offsets = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1],
      ];
      for (const [dr, dc] of offsets) {
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && (!grid[nr][nc] || grid[nr][nc]?.color === enemy)) {
          moves.push([nr, nc]);
        }
      }
    } else if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
      const dirs: [number, number][] = [];
      if (piece.type === 'b' || piece.type === 'q') {
        dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      }
      if (piece.type === 'r' || piece.type === 'q') {
        dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      }
      for (const [dr, dc] of dirs) {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          if (!grid[nr][nc]) {
            moves.push([nr, nc]);
          } else {
            if (grid[nr][nc]?.color === enemy) moves.push([nr, nc]);
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    } else if (piece.type === 'k') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && (!grid[nr][nc] || grid[nr][nc]?.color === enemy)) {
            moves.push([nr, nc]);
          }
        }
      }
    }

    return moves;
  };

  const handleCellClick = (r: number, c: number) => {
    if (winner || isBotThinking) return;
    if (turn !== 'w' && mode === 'bot') return;

    const clickedPiece = board[r][c];

    // If already selected, check if this is a legal target move
    if (selectedCell) {
      const [sr, sc] = selectedCell;
      const isMoveValid = validMoves.some(([mr, mc]) => mr === r && mc === c);

      if (isMoveValid) {
        executeMove(sr, sc, r, c);
        setSelectedCell(null);
        setValidMoves([]);
        return;
      }
    }

    // Select piece if it belongs to current player
    if (clickedPiece && clickedPiece.color === turn) {
      setSelectedCell([r, c]);
      setValidMoves(getLegalMoves(board, r, c));
      soundFx.tap();
    } else {
      setSelectedCell(null);
      setValidMoves([]);
    }
  };

  const executeMove = (fromR: number, fromC: number, toR: number, toC: number, sourceBoard: BoardState = board) => {
    const newBoard = sourceBoard.map((row) => [...row]);
    const piece = newBoard[fromR][fromC];
    if (!piece) return;

    const captured = newBoard[toR][toC];

    // Check if King was captured
    if (captured?.type === 'k') {
      setWinner(piece.color);
      if (piece.color === 'w') {
        soundFx.win();
        confetti({ particleCount: 90, spread: 70 });
        addCoins(40);
        addXp(35);
        addLeaguePoints(20);
      } else {
        soundFx.wrong();
      }
    }

    if (captured) {
      if (captured.color === 'w') setCapturedWhite((prev) => [...prev, captured.type]);
      else setCapturedBlack((prev) => [...prev, captured.type]);
      soundFx.win();
    } else {
      soundFx.move();
    }

    // Pawn Promotion (auto-queen)
    if (piece.type === 'p' && (toR === 0 || toR === 7)) {
      newBoard[toR][toC] = { color: piece.color, type: 'q' };
    } else {
      newBoard[toR][toC] = piece;
    }
    newBoard[fromR][fromC] = null;

    setBoard(newBoard);

    const nextTurn = piece.color === 'w' ? 'b' : 'w';
    setTurn(nextTurn);

    if (mode === 'bot' && nextTurn === 'b' && !winner) {
      setIsBotThinking(true);
      setTimeout(() => {
        makeBotMove(newBoard);
      }, 700);
    }
  };

  const makeBotMove = (currentBoard: BoardState) => {
    // Collect all valid moves for Black pieces
    const allMoves: { from: [number, number]; to: [number, number]; captureVal: number }[] = [];

    const pieceValues: Record<PieceType, number> = {
      p: 1,
      n: 3,
      b: 3,
      r: 5,
      q: 9,
      k: 100,
    };

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (currentBoard[r][c]?.color === 'b') {
          const moves = getLegalMoves(currentBoard, r, c);
          for (const [tr, tc] of moves) {
            const target = currentBoard[tr][tc];
            const captureVal = target ? pieceValues[target.type] : 0;
            allMoves.push({ from: [r, c], to: [tr, tc], captureVal });
          }
        }
      }
    }

    if (allMoves.length === 0) {
      setIsBotThinking(false);
      return;
    }

    // Sort by highest value capture
    allMoves.sort((a, b) => b.captureVal - a.captureVal);

    // Pick top capture or random among top 3
    const topMoves = allMoves.filter((m) => m.captureVal === allMoves[0].captureVal);
    const chosen = topMoves[Math.floor(Math.random() * topMoves.length)] || allMoves[0];

    executeMove(chosen.from[0], chosen.from[1], chosen.to[0], chosen.to[1], currentBoard);
    setIsBotThinking(false);
  };

  const handleReset = () => {
    setBoard(initialBoard());
    setTurn('w');
    setSelectedCell(null);
    setValidMoves([]);
    setCapturedWhite([]);
    setCapturedBlack([]);
    setWinner(null);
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

        <span className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 font-bold flex items-center gap-1">
          <Bot className="w-3.5 h-3.5" />
          <span>{t('شطرنج کلاسیک فیده', 'Classic Chess')}</span>
        </span>

        <button
          onClick={handleReset}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Captured Pieces & Status */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="space-y-0.5">
          <span className="text-xs text-slate-500 block">{t('مهره‌های سفید (شما)', 'White (You)')}</span>
          <div className="text-lg flex gap-0.5">
            {capturedBlack.length > 0 ? (
              capturedBlack.map((p, i) => <span key={i}>{pieceSymbols.b[p]}</span>)
            ) : (
              <span className="text-xs text-slate-400">-</span>
            )}
          </div>
        </div>

        <div className="text-center px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300">
          {winner ? (
            <span className="text-indigo-500">
              {winner === 'w' ? t('کیش و مات! سفید برنده شد! 🏆', 'Checkmate! White wins! 🏆') : t('سیاه برنده شد! 🤖', 'Black wins! 🤖')}
            </span>
          ) : isBotThinking ? (
            <span>{t('ربات در حال محاسبه حرکت...', 'Bot calculating...')}</span>
          ) : (
            <span>{turn === 'w' ? t('نوبت سفید (شما)', 'White to move') : t('نوبت سیاه (ربات)', 'Black to move')}</span>
          )}
        </div>

        <div className="text-left sm:text-left space-y-0.5">
          <span className="text-xs text-slate-500 block">{t('مهره‌های سیاه (حریف)', 'Black (Opponent)')}</span>
          <div className="text-lg flex gap-0.5 justify-end">
            {capturedWhite.length > 0 ? (
              capturedWhite.map((p, i) => <span key={i}>{pieceSymbols.w[p]}</span>)
            ) : (
              <span className="text-xs text-slate-400">-</span>
            )}
          </div>
        </div>
      </div>

      {/* 8x8 Chessboard */}
      <div className="p-3 sm:p-4 bg-amber-950/20 dark:bg-slate-900 border-4 border-amber-900/40 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col items-center select-none">
        <div className="grid grid-cols-8 gap-0 border border-amber-900/40 rounded-xl overflow-hidden w-full max-w-md aspect-square shadow-inner">
          {board.map((row, r) =>
            row.map((piece, c) => {
              const isDarkSquare = (r + c) % 2 === 1;
              const isSelected = selectedCell && selectedCell[0] === r && selectedCell[1] === c;
              const isValidMove = validMoves.some(([mr, mc]) => mr === r && mc === c);

              let squareBg = isDarkSquare ? 'bg-[#b58863]' : 'bg-[#f0d9b5]';
              if (isSelected) squareBg = 'bg-indigo-400/80';

              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleCellClick(r, c)}
                  className={`aspect-square relative flex items-center justify-center transition-colors ${squareBg} hover:opacity-90`}
                >
                  {/* Legal move indicator dot or ring */}
                  {isValidMove && (
                    <div
                      className={`absolute w-3.5 h-3.5 rounded-full z-10 ${
                        piece ? 'ring-4 ring-rose-500/80' : 'bg-indigo-600/60'
                      }`}
                    />
                  )}

                  {/* Piece Symbol */}
                  {piece && (
                    <span
                      className={`text-2xl sm:text-4xl font-serif leading-none select-none drop-shadow-sm ${
                        piece.color === 'w' ? 'text-white' : 'text-slate-950'
                      }`}
                    >
                      {pieceSymbols[piece.color][piece.type]}
                    </span>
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

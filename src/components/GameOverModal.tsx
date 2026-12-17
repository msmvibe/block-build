import React, { useEffect } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

interface GameOverModalProps {
  score: number;
  bestScore: number;
  isNewBest: boolean;
  linesCleared: number;
  maxCombo: number;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  bestScore,
  isNewBest,
  linesCleared,
  maxCombo,
  onRestart,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onRestart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onRestart]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060C]/80 backdrop-blur-md p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 16, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className="w-full max-w-sm rounded-3xl bg-[#0E1425] border border-white/[0.1] p-6 sm:p-7 text-center shadow-[0_28px_72px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)]"
      >
        <h2 className="font-display text-3xl font-black tracking-tight text-white">
          No More Moves
        </h2>
        <p className="mt-1.5 text-sm text-slate-400">
          {isNewBest ? 'New all-time personal record achieved.' : 'The board is locked out of placements.'}
        </p>

        {/* Primary Final Score */}
        <div className="mt-6 py-4 rounded-2xl bg-[#151D33] border border-white/[0.06]">
          <div className="text-xs font-medium text-slate-400">Final Score</div>
          <div className="mt-1 font-mono-num text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            {score.toLocaleString()}
          </div>
          {isNewBest && (
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>New All-Time Best</span>
            </div>
          )}
        </div>

        {/* Clean Unboxed Summary Metrics */}
        <div className="mt-5 grid grid-cols-3 gap-2 text-center border-y border-white/[0.07] py-3.5">
          <div>
            <div className="text-xs text-slate-400">Best</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-amber-300">
              {bestScore.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Lines</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-cyan-300">
              {linesCleared}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Max Combo</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-emerald-300">
              {maxCombo > 0 ? `×${maxCombo}` : '—'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-cyan-300 via-cyan-400 to-cyan-500 hover:brightness-105 active:scale-[0.98] py-3.5 px-6 text-base font-display font-extrabold text-slate-950 shadow-[0_10px_28px_rgba(6,182,212,0.35),inset_0_2px_1px_rgba(255,255,255,0.6)] transition-all duration-150 min-h-[50px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          <RotateCcw className="w-4 h-4 stroke-[2.5]" />
          <span>Play Again</span>
        </button>
      </motion.div>
    </motion.div>
  );
};

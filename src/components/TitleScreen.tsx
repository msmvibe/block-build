import React, { useEffect } from 'react';
import { Play, Trophy, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  bestScore: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onStart: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  bestScore,
  isMuted,
  onToggleMute,
  onStart,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStart]);

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#0b0e14] flex flex-col items-center justify-between px-4 py-5 sm:py-8">
      {/* Atmospheric subtle grid & neon glow backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 34%, rgba(6, 182, 212, 0.16), transparent 55%), radial-gradient(circle at 22% 76%, rgba(244, 63, 94, 0.1), transparent 45%), radial-gradient(circle at 80% 78%, rgba(245, 158, 11, 0.1), transparent 45%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* Top minimal utility row */}
      <div className="relative z-10 w-full max-w-md flex items-center justify-between">
        <PWAInstallButton variant="compact" />
        <div className="ml-auto">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.09] text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>
        </div>
      </div>

      {/* Center Hero Lockup */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center max-w-md w-full my-auto"
      >
        {/* Bespoke SVG 3D-Beveled Block Cluster Emblem */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="mb-6"
        >
          <img
            src="./icon.svg"
            alt="Block Build logo"
            width={116}
            height={116}
            className="w-[104px] h-[104px] sm:w-[116px] sm:h-[116px] rounded-[26px] drop-shadow-[0_18px_36px_rgba(6,182,212,0.3)]"
          />
        </motion.div>

        <h1 className="font-display text-5xl sm:text-6xl font-black tracking-tight text-white leading-none text-balance">
          Block <span className="text-cyan-400">Build</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-xs leading-relaxed">
          Fit glossy blocks into the 8×8 grid. Clear full rows and columns to chain massive combos.
        </p>

        {bestScore > 0 && (
          <div className="mt-5 flex items-center gap-2 text-sm text-amber-300/95 font-medium">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>All-Time Best</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="font-mono-num font-bold text-white">{bestScore.toLocaleString()}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onStart}
          className="mt-7 inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-cyan-300 via-cyan-400 to-cyan-500 hover:brightness-105 active:scale-[0.98] px-10 py-4 text-base sm:text-lg font-display font-extrabold text-slate-950 shadow-[0_12px_32px_rgba(6,182,212,0.4),inset_0_2px_1px_rgba(255,255,255,0.65)] transition-all duration-150 min-h-[54px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0e14]"
        >
          <Play className="w-5 h-5 fill-slate-950" />
          <span>Start Game</span>
        </button>

        <p className="mt-5 text-xs text-slate-500 tracking-wide">
          Drag blocks onto grid · Clear rows or columns · Enter to start
        </p>
      </motion.div>

      {/* Clean Footer Credit */}
      <footer className="relative z-10 text-xs text-slate-500 font-medium tracking-wide">
        Powered by <span className="text-slate-300">Waney &amp; Co</span>
      </footer>
    </div>
  );
};

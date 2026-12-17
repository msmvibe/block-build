import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BLOCK_THEMES } from '../game/shapes';
import type { BoardGrid, DragState, FloatingPopup } from '../types/game';

interface GameBoardProps {
  grid: BoardGrid;
  boardRef: React.RefObject<HTMLDivElement | null>;
  cellSize: number;
  cellGap: number;
  dragState: DragState | null;
  popups: FloatingPopup[];
  shakeKey: number;
  shakeIntensity: number;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  grid,
  boardRef,
  cellSize,
  cellGap,
  dragState,
  popups,
  shakeKey,
  shakeIntensity,
}) => {
  const boardInnerSize = cellSize * 8 + cellGap * 7;

  // Determine hover preview coordinates & predicted line-clear highlights
  const previewCellSet = new Set<string>();
  const clearRowSet = new Set<number>();
  const clearColSet = new Set<number>();

  if (dragState && dragState.isValidHover && dragState.hoverCoord) {
    const { matrix } = dragState.piece;
    const { row: baseR, col: baseC } = dragState.hoverCoord;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c] === 1) {
          previewCellSet.add(`${baseR + r},${baseC + c}`);
        }
      }
    }
    dragState.previewClearRows.forEach((r) => clearRowSet.add(r));
    dragState.previewClearCols.forEach((c) => clearColSet.add(c));
  }

  const hoverTheme = dragState ? BLOCK_THEMES[dragState.piece.color] : null;
  const shakeOffset = Math.min(9, 3 + shakeIntensity * 2);

  return (
    <motion.div
      key={shakeKey}
      initial={
        shakeIntensity > 0
          ? { x: -shakeOffset, y: shakeOffset * 0.6 }
          : false
      }
      animate={{ x: 0, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 750,
        damping: 18,
        mass: 0.4,
      }}
      className="relative flex items-center justify-center rounded-2xl p-2.5 sm:p-3 bg-[#0E1425] border border-white/[0.08] shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)]"
    >
      {/* Subtle ambient rim glow when a clear is predicted */}
      {hoverTheme && (clearRowSet.size > 0 || clearColSet.size > 0) && (
        <div
          aria-hidden="true"
          className="absolute -inset-[1px] rounded-2xl pointer-events-none transition-opacity duration-150"
          style={{
            boxShadow: `0 0 28px ${hoverTheme.glow}`,
            border: `1px solid ${hoverTheme.border}`,
          }}
        />
      )}

      {/* 8x8 Grid */}
      <div
        ref={boardRef}
        className="relative grid grid-cols-8 grid-rows-8"
        style={{
          width: `${boardInnerSize}px`,
          height: `${boardInnerSize}px`,
          gap: `${cellGap}px`,
        }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const coordKey = `${r},${c}`;
            const isGhost = previewCellSet.has(coordKey);
            const inPredictedClear = clearRowSet.has(r) || clearColSet.has(c);

            // Render active color: if in predicted clear + hoverTheme, tint glow!
            const cellTheme = cell.color ? BLOCK_THEMES[cell.color] : null;
            const effectiveTheme =
              inPredictedClear && hoverTheme && (cell.occupied || isGhost)
                ? hoverTheme
                : cellTheme;

            return (
              <div
                key={coordKey}
                data-row={r}
                data-col={c}
                className="relative w-full h-full rounded-[22%]"
                style={{
                  backgroundColor: '#151D33',
                  boxShadow:
                    'inset 0 2px 5px rgba(0, 0, 0, 0.65), inset 0 0 0 1px rgba(255, 255, 255, 0.04)',
                }}
              >
                {/* Predicted line-clear lane highlight */}
                {inPredictedClear && !cell.occupied && !isGhost && hoverTheme && (
                  <div
                    className="absolute inset-0 rounded-[22%] pointer-events-none"
                    style={{
                      backgroundColor: hoverTheme.glow,
                      opacity: 0.14,
                    }}
                  />
                )}

                {/* Occupied block */}
                {cell.occupied && effectiveTheme && (
                  <div
                    className={`block-bevel-3d w-full h-full ${
                      cell.clearing ? 'animate-cell-clear' : ''
                    }`}
                    style={{
                      background: effectiveTheme.gradient,
                      border: `1px solid ${effectiveTheme.border}`,
                      boxShadow: inPredictedClear
                        ? `0 0 14px ${effectiveTheme.glow}, inset 0 2px 1px rgba(255,255,255,0.6)`
                        : undefined,
                      transform: cell.justPlaced ? 'scale(1)' : undefined,
                      transition: 'box-shadow 120ms ease',
                    }}
                  />
                )}

                {/* Glowing Ghost Preview */}
                {!cell.occupied && isGhost && hoverTheme && (
                  <div
                    className="block-bevel-3d w-full h-full animate-ghost-pulse pointer-events-none"
                    style={{
                      background: hoverTheme.gradient,
                      border: `1px solid ${hoverTheme.border}`,
                      boxShadow: `0 0 16px ${hoverTheme.glow}`,
                    }}
                  />
                )}
              </div>
            );
          }),
        )}
      </div>

      {/* Floating Score & Combo Popups */}
      <div className="absolute inset-0 pointer-events-none overflow-visible z-30">
        <AnimatePresence>
          {popups.map((popup) => (
            <motion.div
              key={popup.id}
              initial={{ opacity: 0, y: 12, scale: 0.72 }}
              animate={{ opacity: 1, y: -36, scale: 1 }}
              exit={{ opacity: 0, y: -64, scale: 0.92 }}
              transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center whitespace-nowrap"
              style={{
                left: `${popup.x}%`,
                top: `${popup.y}%`,
              }}
            >
              {popup.subtext && (
                <span
                  className={`font-display font-black tracking-wide uppercase drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)] ${
                    popup.tone === 'amazing'
                      ? 'text-xl sm:text-2xl text-amber-300'
                      : popup.tone === 'combo'
                        ? 'text-lg sm:text-xl text-cyan-300'
                        : 'text-base sm:text-lg text-emerald-300'
                  }`}
                >
                  {popup.subtext}
                </span>
              )}
              <span
                className={`font-mono-num font-extrabold drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] ${
                  popup.tone === 'amazing'
                    ? 'text-2xl sm:text-3xl text-white'
                    : 'text-xl sm:text-2xl text-white'
                }`}
              >
                {popup.text}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

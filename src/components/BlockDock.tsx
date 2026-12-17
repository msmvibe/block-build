import React from 'react';
import { motion } from 'framer-motion';
import { hasAnyValidPlacement } from '../game/engine';
import type { BoardGrid, DockPiece } from '../types/game';
import { BlockPieceView } from './BlockPieceView';

interface BlockDockProps {
  dock: DockPiece[];
  grid: BoardGrid;
  boardWidth: number;
  dockHeight: number;
  draggedDockIndex: number | null;
  disabled: boolean;
  onPiecePointerDown: (e: React.PointerEvent<HTMLDivElement>, piece: DockPiece, index: number) => void;
}

export const BlockDock: React.FC<BlockDockProps> = ({
  dock,
  grid,
  boardWidth,
  dockHeight,
  draggedDockIndex,
  disabled,
  onPiecePointerDown,
}) => {
  // Calculate dock cell size so even a 5-cell wide/tall piece fits cleanly inside a slot
  const slotWidth = Math.max(76, Math.floor((boardWidth - 24) / 3));
  const maxPieceDim = 5;
  const maxInnerWidth = slotWidth - 16;
  const maxInnerHeight = dockHeight - 16;
  const rawCell = Math.floor(Math.min(maxInnerWidth, maxInnerHeight) / maxPieceDim);
  const dockCellSize = Math.max(12, Math.min(24, rawCell));
  const dockGap = Math.max(2, Math.round(dockCellSize * 0.14));

  return (
    <div
      className="flex items-center justify-between gap-2 sm:gap-3 rounded-2xl bg-[#0E1425]/90 border border-white/[0.07] px-2.5 sm:px-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_12px_32px_rgba(0,0,0,0.45)]"
      style={{
        width: `${boardWidth}px`,
        height: `${dockHeight}px`,
      }}
    >
      {dock.map((piece, index) => {
        const isBeingDragged = draggedDockIndex === index;
        const canFit = !piece.placed && hasAnyValidPlacement(grid, piece.matrix);

        return (
          <div
            key={piece.instanceId}
            onPointerDown={(e) => {
              if (disabled || piece.placed || !canFit) return;
              onPiecePointerDown(e, piece, index);
            }}
            className={`relative flex-1 h-full flex items-center justify-center rounded-xl touch-none select-none transition-colors duration-150 ${
              !piece.placed && canFit && !disabled
                ? 'cursor-grab active:cursor-grabbing hover:bg-white/[0.03]'
                : 'cursor-default'
            }`}
          >
            {!piece.placed && !isBeingDragged && (
              <motion.div
                initial={{ scale: 0.55, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 26,
                  delay: index * 0.04,
                }}
                className="pointer-events-none"
              >
                <BlockPieceView
                  matrix={piece.matrix}
                  color={piece.color}
                  cellSize={dockCellSize}
                  gap={dockGap}
                  dimmed={!canFit}
                />
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
};

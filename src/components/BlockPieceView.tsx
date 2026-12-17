import React from 'react';
import { BLOCK_THEMES } from '../game/shapes';
import type { BlockColorId, ShapeMatrix } from '../types/game';

interface BlockPieceViewProps {
  matrix: ShapeMatrix;
  color: BlockColorId;
  cellSize: number;
  gap: number;
  dimmed?: boolean;
  isDraggingOverlay?: boolean;
}

export const BlockPieceView: React.FC<BlockPieceViewProps> = ({
  matrix,
  color,
  cellSize,
  gap,
  dimmed = false,
  isDraggingOverlay = false,
}) => {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const theme = BLOCK_THEMES[color];

  return (
    <div
      className="grid"
      style={{
        gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
        gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
        gap: `${gap}px`,
        opacity: dimmed ? 0.36 : 1,
        filter: isDraggingOverlay
          ? `drop-shadow(0 18px 26px rgba(0, 0, 0, 0.65)) drop-shadow(0 0 16px ${theme.glow})`
          : dimmed
            ? 'grayscale(0.45)'
            : undefined,
        transition: 'opacity 160ms ease, filter 160ms ease',
      }}
    >
      {matrix.map((row, r) =>
        row.map((val, c) =>
          val === 1 ? (
            <div
              key={`${r}-${c}`}
              className="block-bevel-3d w-full h-full"
              style={{
                background: theme.gradient,
                border: `1px solid ${theme.border}`,
              }}
            />
          ) : (
            <div key={`${r}-${c}`} className="w-full h-full pointer-events-none" />
          ),
        ),
      )}
    </div>
  );
};

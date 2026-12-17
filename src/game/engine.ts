import type { BoardGrid, DockPiece, GridCoord, ShapeMatrix } from '../types/game';
import { COLOR_IDS, createDockPiece, generateRandomRack, POLYOMINO_TEMPLATES } from './shapes';

export const GRID_SIZE = 8;

export function createEmptyGrid(): BoardGrid {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ({
      occupied: false,
      color: null,
      clearing: false,
      justPlaced: false,
    })),
  );
}

export function countMatrixCells(matrix: ShapeMatrix): number {
  let count = 0;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c] === 1) count++;
    }
  }
  return count;
}

export function canPlaceMatrix(
  grid: BoardGrid,
  matrix: ShapeMatrix,
  originRow: number,
  originCol: number,
): boolean {
  const rows = matrix.length;
  const cols = matrix[0].length;

  if (
    originRow < 0 ||
    originCol < 0 ||
    originRow + rows > GRID_SIZE ||
    originCol + cols > GRID_SIZE
  ) {
    return false;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (matrix[r][c] === 1) {
        if (grid[originRow + r][originCol + c].occupied) {
          return false;
        }
      }
    }
  }
  return true;
}

export function hasAnyValidPlacement(grid: BoardGrid, matrix: ShapeMatrix): boolean {
  const rows = matrix.length;
  const cols = matrix[0].length;
  for (let r = 0; r <= GRID_SIZE - rows; r++) {
    for (let c = 0; c <= GRID_SIZE - cols; c++) {
      if (canPlaceMatrix(grid, matrix, r, c)) {
        return true;
      }
    }
  }
  return false;
}

export function canAnyPieceFit(grid: BoardGrid, dock: DockPiece[]): boolean {
  return dock.some((piece) => !piece.placed && hasAnyValidPlacement(grid, piece.matrix));
}

export function getPreviewClearedLines(
  grid: BoardGrid,
  matrix: ShapeMatrix,
  originRow: number,
  originCol: number,
): { rows: number[]; cols: number[] } {
  if (!canPlaceMatrix(grid, matrix, originRow, originCol)) {
    return { rows: [], cols: [] };
  }

  const simulated = grid.map((row) => row.map((cell) => cell.occupied));
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c] === 1) {
        simulated[originRow + r][originCol + c] = true;
      }
    }
  }

  const fullRows: number[] = [];
  const fullCols: number[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    if (simulated[r].every(Boolean)) fullRows.push(r);
  }
  for (let c = 0; c < GRID_SIZE; c++) {
    let colFull = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (!simulated[r][c]) {
        colFull = false;
        break;
      }
    }
    if (colFull) fullCols.push(c);
  }

  return { rows: fullRows, cols: fullCols };
}

export interface PlacementResult {
  gridWithPiece: BoardGrid;
  clearedRows: number[];
  clearedCols: number[];
  clearedCoords: Array<{ row: number; col: number; color: NonNullable<BoardGrid[0][0]['color']> }>;
  cellsPlacedCount: number;
  linesClearedCount: number;
  isBoardClear: boolean;
}

export function evaluatePlacement(
  grid: BoardGrid,
  piece: DockPiece,
  origin: GridCoord,
): PlacementResult {
  const nextGrid: BoardGrid = grid.map((row) =>
    row.map((cell) => ({ ...cell, justPlaced: false, clearing: false })),
  );

  let cellsPlacedCount = 0;
  for (let r = 0; r < piece.matrix.length; r++) {
    for (let c = 0; c < piece.matrix[r].length; c++) {
      if (piece.matrix[r][c] === 1) {
        nextGrid[origin.row + r][origin.col + c] = {
          occupied: true,
          color: piece.color,
          justPlaced: true,
          clearing: false,
        };
        cellsPlacedCount += 1;
      }
    }
  }

  const clearedRows: number[] = [];
  const clearedCols: number[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    if (nextGrid[r].every((cell) => cell.occupied)) {
      clearedRows.push(r);
    }
  }

  for (let c = 0; c < GRID_SIZE; c++) {
    let full = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (!nextGrid[r][c].occupied) {
        full = false;
        break;
      }
    }
    if (full) clearedCols.push(c);
  }

  const clearedMap = new Map<string, { row: number; col: number; color: NonNullable<BoardGrid[0][0]['color']> }>();

  for (const r of clearedRows) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const cell = nextGrid[r][c];
      if (cell.color) {
        clearedMap.set(`${r},${c}`, { row: r, col: c, color: cell.color });
        nextGrid[r][c].clearing = true;
      }
    }
  }

  for (const c of clearedCols) {
    for (let r = 0; r < GRID_SIZE; r++) {
      const cell = nextGrid[r][c];
      if (cell.color) {
        clearedMap.set(`${r},${c}`, { row: r, col: c, color: cell.color });
        nextGrid[r][c].clearing = true;
      }
    }
  }

  const clearedCoords = Array.from(clearedMap.values());
  const linesClearedCount = clearedRows.length + clearedCols.length;

  // Check if clearing leaves the entire board empty
  let remainingOccupied = 0;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (nextGrid[r][c].occupied && !nextGrid[r][c].clearing) {
        remainingOccupied += 1;
      }
    }
  }

  const isBoardClear = linesClearedCount > 0 && remainingOccupied === 0;

  return {
    gridWithPiece: nextGrid,
    clearedRows,
    clearedCols,
    clearedCoords,
    cellsPlacedCount,
    linesClearedCount,
    isBoardClear,
  };
}

export function clearMarkedCells(grid: BoardGrid): BoardGrid {
  return grid.map((row) =>
    row.map((cell) =>
      cell.clearing
        ? { occupied: false, color: null, clearing: false, justPlaced: false }
        : { ...cell, clearing: false, justPlaced: false },
    ),
  );
}

export function calculateMovePoints(
  cellsPlaced: number,
  linesCleared: number,
  nextCombo: number,
  isBoardClear: boolean,
): { totalPoints: number; clearPoints: number; praiseLabel: string | null } {
  const basePlacementPoints = cellsPlaced;
  if (linesCleared === 0) {
    return {
      totalPoints: basePlacementPoints,
      clearPoints: 0,
      praiseLabel: null,
    };
  }

  // Multi-line escalating base: 1 line = 100, 2 lines = 300, 3 lines = 600, 4+ lines = 1000+
  const lineBonus = linesCleared === 1 ? 100 : linesCleared === 2 ? 300 : linesCleared === 3 ? 600 : linesCleared * 250;
  const comboMultiplier = Math.max(1, nextCombo);
  const boardClearBonus = isBoardClear ? 500 : 0;
  const clearPoints = lineBonus * comboMultiplier + boardClearBonus;

  let praiseLabel: string | null = null;
  if (isBoardClear) {
    praiseLabel = 'BOARD CLEAR!';
  } else if (linesCleared >= 4) {
    praiseLabel = 'UNBELIEVABLE!';
  } else if (linesCleared === 3) {
    praiseLabel = 'AMAZING!';
  } else if (linesCleared === 2) {
    praiseLabel = 'DOUBLE CLEAR!';
  } else if (nextCombo >= 3) {
    praiseLabel = 'ON FIRE!';
  }

  return {
    totalPoints: basePlacementPoints + clearPoints,
    clearPoints,
    praiseLabel,
  };
}

/**
 * Generates 3 new dock pieces with a gentle playability safeguard:
 * guarantees at least 1 piece can fit on the current board if ANY template in the catalog fits.
 */
export function generatePlayableRack(grid: BoardGrid): DockPiece[] {
  for (let attempt = 0; attempt < 6; attempt++) {
    const rack = generateRandomRack();
    if (rack.some((p) => hasAnyValidPlacement(grid, p.matrix))) {
      return rack;
    }
  }

  // Fallback: pick a fitting template explicitly for slot 0 so players aren't unfairly bricked on a sparse board
  const fittingTemplates = POLYOMINO_TEMPLATES.filter((t) => hasAnyValidPlacement(grid, t.matrix));
  const fallbackRack = generateRandomRack();
  if (fittingTemplates.length > 0) {
    const picked = fittingTemplates[Math.floor(Math.random() * fittingTemplates.length)];
    const color = COLOR_IDS[Math.floor(Math.random() * COLOR_IDS.length)];
    fallbackRack[0] = createDockPiece(picked, color);
  }
  return fallbackRack;
}

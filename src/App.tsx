import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { AnimatedScore } from './components/AnimatedScore';
import { BlockDock } from './components/BlockDock';
import { BlockPieceView } from './components/BlockPieceView';
import { GameBoard } from './components/GameBoard';
import { GameOverModal } from './components/GameOverModal';
import { ParticleCanvas, type BurstCellInput, type ParticleCanvasHandle } from './components/ParticleCanvas';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TitleScreen } from './components/TitleScreen';
import {
  calculateMovePoints,
  canAnyPieceFit,
  canPlaceMatrix,
  clearMarkedCells,
  createEmptyGrid,
  evaluatePlacement,
  generatePlayableRack,
  getPreviewClearedLines,
  GRID_SIZE,
} from './game/engine';
import type {
  BoardGrid,
  DockPiece,
  DragState,
  FloatingPopup,
  GamePhase,
  GridCoord,
} from './types/game';

const BEST_SCORE_STORAGE_KEY = 'waney_block_blast_best_score';

function loadBestScore(): number {
  try {
    const raw = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(score));
  } catch {
    // Ignore storage errors
  }
}

function computeBoardDimensions(winW: number, winH: number) {
  const isSmallScreen = winW < 520;
  const topBarReserve = isSmallScreen ? 86 : 94;
  const footerReserve = 28;
  const verticalSpacing = isSmallScreen ? 32 : 44;
  const availH = Math.max(320, winH - topBarReserve - footerReserve - verticalSpacing);

  const dockHeight = Math.round(Math.max(82, Math.min(118, availH * 0.22)));
  const maxBoardOuter = Math.min(winW - (isSmallScreen ? 20 : 40), availH - dockHeight, 468);

  const framePadding = isSmallScreen ? 20 : 24;
  const cellGap = maxBoardOuter < 320 ? 3 : maxBoardOuter < 400 ? 4 : 5;
  const cellSize = Math.max(28, Math.floor((maxBoardOuter - framePadding - cellGap * 7) / 8));
  const boardOuterWidth = cellSize * 8 + cellGap * 7 + framePadding;

  return {
    cellSize,
    cellGap,
    boardOuterWidth,
    dockHeight,
  };
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [grid, setGrid] = useState<BoardGrid>(() => createEmptyGrid());
  const [dock, setDock] = useState<DockPiece[]>(() => generatePlayableRack(createEmptyGrid()));
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore());
  const [isNewBestThisRun, setIsNewBestThisRun] = useState<boolean>(false);
  const [combo, setCombo] = useState<number>(0);
  const [movesSinceClear, setMovesSinceClear] = useState<number>(0);
  const [totalLinesCleared, setTotalLinesCleared] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);

  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [shakeKey, setShakeKey] = useState<number>(0);
  const [shakeIntensity, setShakeIntensity] = useState<number>(0);
  const [isResolvingClear, setIsResolvingClear] = useState<boolean>(false);

  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 400,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  const boardRef = useRef<HTMLDivElement | null>(null);
  const particleRef = useRef<ParticleCanvasHandle | null>(null);

  // Refs for stable pointer event handling
  const dragRef = useRef<DragState | null>(null);
  const gridRef = useRef<BoardGrid>(grid);
  const dockRef = useRef<DockPiece[]>(dock);
  const comboRef = useRef<number>(combo);
  const movesSinceClearRef = useRef<number>(movesSinceClear);
  const scoreRef = useRef<number>(score);
  const bestScoreRef = useRef<number>(bestScore);
  const isNewBestRef = useRef<boolean>(isNewBestThisRun);
  const clearTimeoutRef = useRef<number | null>(null);
  const gameOverTimeoutRef = useRef<number | null>(null);

  gridRef.current = grid;
  dockRef.current = dock;
  comboRef.current = combo;
  movesSinceClearRef.current = movesSinceClear;
  scoreRef.current = score;
  bestScoreRef.current = bestScore;
  isNewBestRef.current = isNewBestThisRun;

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const dims = computeBoardDimensions(viewport.w, viewport.h);

  const cleanupTimers = useCallback(() => {
    if (clearTimeoutRef.current !== null) {
      window.clearTimeout(clearTimeoutRef.current);
      clearTimeoutRef.current = null;
    }
    if (gameOverTimeoutRef.current !== null) {
      window.clearTimeout(gameOverTimeoutRef.current);
      gameOverTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => cleanupTimers, [cleanupTimers]);

  const addPopup = useCallback(
    (text: string, x: number, y: number, tone: FloatingPopup['tone'], subtext?: string) => {
      const id = `pop_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setPopups((prev) => [...prev, { id, text, subtext, x, y, tone, createdAt: Date.now() }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 850);
    },
    [],
  );

  const startNewGame = useCallback(() => {
    cleanupTimers();
    soundEngine.playClick();
    const freshGrid = createEmptyGrid();
    const freshDock = generatePlayableRack(freshGrid);
    setGrid(freshGrid);
    setDock(freshDock);
    setScore(0);
    setIsNewBestThisRun(false);
    setCombo(0);
    setMovesSinceClear(0);
    setTotalLinesCleared(0);
    setMaxCombo(0);
    setPopups([]);
    setDragState(null);
    dragRef.current = null;
    setIsResolvingClear(false);
    setShakeIntensity(0);
    setPhase('PLAYING');
  }, [cleanupTimers]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
      } else if (e.key === 'Escape' && phase === 'PLAYING') {
        startNewGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleMute, phase, startNewGame]);

  const computeHoverFromPointer = useCallback(
    (
      piece: DockPiece,
      clientX: number,
      clientY: number,
      offsetY: number,
      currentGrid: BoardGrid,
    ): {
      hoverCoord: GridCoord | null;
      isValidHover: boolean;
      previewClearRows: number[];
      previewClearCols: number[];
    } => {
      const boardEl = boardRef.current;
      if (!boardEl) {
        return { hoverCoord: null, isValidHover: false, previewClearRows: [], previewClearCols: [] };
      }

      const rect = boardEl.getBoundingClientRect();
      const { cellSize, cellGap } = dims;
      const stride = cellSize + cellGap;

      const rows = piece.matrix.length;
      const cols = piece.matrix[0].length;
      const pieceW = cols * cellSize + (cols - 1) * cellGap;
      const pieceH = rows * cellSize + (rows - 1) * cellGap;

      const pieceLeft = clientX - pieceW / 2;
      const pieceTop = clientY + offsetY - pieceH / 2;

      // Reject if dragged clearly outside the board boundary
      const margin = cellSize * 1.1;
      if (
        pieceLeft + pieceW < rect.left - margin ||
        pieceLeft > rect.right + margin ||
        pieceTop + pieceH < rect.top - margin ||
        pieceTop > rect.bottom + margin
      ) {
        return { hoverCoord: null, isValidHover: false, previewClearRows: [], previewClearCols: [] };
      }

      const col = Math.round((pieceLeft - rect.left) / stride);
      const row = Math.round((pieceTop - rect.top) / stride);

      const valid = canPlaceMatrix(currentGrid, piece.matrix, row, col);
      if (!valid) {
        return { hoverCoord: null, isValidHover: false, previewClearRows: [], previewClearCols: [] };
      }

      const { rows: previewClearRows, cols: previewClearCols } = getPreviewClearedLines(
        currentGrid,
        piece.matrix,
        row,
        col,
      );

      return {
        hoverCoord: { row, col },
        isValidHover: true,
        previewClearRows,
        previewClearCols,
      };
    },
    [dims],
  );

  const commitPiecePlacement = useCallback(
    (piece: DockPiece, dockIndex: number, coord: GridCoord) => {
      const currentGrid = gridRef.current;
      if (!canPlaceMatrix(currentGrid, piece.matrix, coord.row, coord.col)) {
        soundEngine.playInvalidReturn();
        return;
      }

      const result = evaluatePlacement(currentGrid, piece, coord);
      const nextDock = dockRef.current.map((item, idx) =>
        idx === dockIndex ? { ...item, placed: true } : item,
      );

      const didClear = result.linesClearedCount > 0;
      const nextCombo = didClear ? comboRef.current + 1 : comboRef.current;
      const nextMovesSinceClear = didClear ? 0 : movesSinceClearRef.current + 1;
      const effectiveCombo = didClear ? nextCombo : nextMovesSinceClear >= 3 ? 0 : comboRef.current;

      const { totalPoints, clearPoints, praiseLabel } = calculateMovePoints(
        result.cellsPlacedCount,
        result.linesClearedCount,
        didClear ? nextCombo : 0,
        result.isBoardClear,
      );

      const updatedScore = scoreRef.current + totalPoints;
      setScore(updatedScore);
      setCombo(effectiveCombo);
      setMovesSinceClear(nextMovesSinceClear);
      if (didClear) {
        setTotalLinesCleared((prev) => prev + result.linesClearedCount);
        setMaxCombo((prev) => Math.max(prev, nextCombo));
      }

      if (updatedScore > bestScoreRef.current) {
        setBestScore(updatedScore);
        saveBestScore(updatedScore);
        if (!isNewBestRef.current && bestScoreRef.current > 0) {
          setIsNewBestThisRun(true);
          soundEngine.playNewBest();
        }
      }

      setGrid(result.gridWithPiece);
      setDock(nextDock);
      soundEngine.playPlace();

      const finalizeTurnState = (settledGrid: BoardGrid) => {
        const allPlaced = nextDock.every((d) => d.placed);
        const activeDock = allPlaced ? generatePlayableRack(settledGrid) : nextDock;
        if (allPlaced) {
          setDock(activeDock);
        }

        if (!canAnyPieceFit(settledGrid, activeDock)) {
          gameOverTimeoutRef.current = window.setTimeout(() => {
            soundEngine.playGameOver();
            setPhase('GAME_OVER');
          }, 340);
        }
      };

      if (didClear) {
        setIsResolvingClear(true);
        soundEngine.playClear(result.linesClearedCount, nextCombo);

        // Screen shake proportional to clear size & combo
        setShakeIntensity(Math.min(4, result.linesClearedCount + (nextCombo >= 2 ? 1 : 0)));
        setShakeKey((k) => k + 1);

        // Emit Canvas Particle Explosions at exact cell positions
        const boardEl = boardRef.current;
        if (boardEl && particleRef.current) {
          const rect = boardEl.getBoundingClientRect();
          const stride = dims.cellSize + dims.cellGap;

          const burstInputs: BurstCellInput[] = result.clearedCoords.map((cell) => ({
            x: rect.left + cell.col * stride + dims.cellSize / 2,
            y: rect.top + cell.row * stride + dims.cellSize / 2,
            size: dims.cellSize,
            color: cell.color,
          }));

          particleRef.current.burstCells(
            burstInputs,
            1 + (result.linesClearedCount - 1) * 0.35 + Math.min(0.6, (nextCombo - 1) * 0.15),
          );

          // Centroid shockwave & popup position
          let sumX = 0;
          let sumY = 0;
          for (const c of burstInputs) {
            sumX += c.x;
            sumY += c.y;
          }
          const avgX = sumX / Math.max(1, burstInputs.length);
          const avgY = sumY / Math.max(1, burstInputs.length);

          if (result.linesClearedCount >= 2 || nextCombo >= 2) {
            particleRef.current.spawnShockwave(
              avgX,
              avgY,
              piece.color,
              140 + result.linesClearedCount * 45,
            );
          }

          const pctX = Math.max(20, Math.min(80, ((avgX - rect.left) / rect.width) * 100));
          const pctY = Math.max(18, Math.min(82, ((avgY - rect.top) / rect.height) * 100));

          const comboSubtext =
            nextCombo >= 2
              ? praiseLabel
                ? `${praiseLabel} · COMBO ×${nextCombo}!`
                : `COMBO ×${nextCombo}!`
              : praiseLabel ?? undefined;

          const tone: FloatingPopup['tone'] =
            result.linesClearedCount >= 3 || result.isBoardClear
              ? 'amazing'
              : nextCombo >= 2
                ? 'combo'
                : 'clear';

          addPopup(`+${clearPoints}`, pctX, pctY, tone, comboSubtext);
        }

        clearTimeoutRef.current = window.setTimeout(() => {
          const clearedGrid = clearMarkedCells(result.gridWithPiece);
          setGrid(clearedGrid);
          setIsResolvingClear(false);
          finalizeTurnState(clearedGrid);
        }, 230);
      } else {
        // Subtle small score popup at placement center
        const boardEl = boardRef.current;
        if (boardEl) {
          const rows = piece.matrix.length;
          const cols = piece.matrix[0].length;
          const pctX = ((coord.col + cols / 2) / GRID_SIZE) * 100;
          const pctY = ((coord.row + rows / 2) / GRID_SIZE) * 100;
          addPopup(`+${totalPoints}`, pctX, pctY, 'score');
        }
        finalizeTurnState(result.gridWithPiece);
      }
    },
    [addPopup, dims.cellGap, dims.cellSize],
  );

  // Global window pointer listeners while dragging
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current || e.pointerId !== current.pointerId) return;

      const hover = computeHoverFromPointer(
        current.piece,
        e.clientX,
        e.clientY,
        current.offsetY,
        gridRef.current,
      );

      if (
        hover.isValidHover &&
        hover.hoverCoord &&
        (current.hoverCoord?.row !== hover.hoverCoord.row ||
          current.hoverCoord?.col !== hover.hoverCoord.col)
      ) {
        soundEngine.playSnapTick();
      }

      const nextDrag: DragState = {
        ...current,
        clientX: e.clientX,
        clientY: e.clientY,
        ...hover,
      };
      dragRef.current = nextDrag;
      setDragState(nextDrag);
    };

    const handlePointerUp = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current || e.pointerId !== current.pointerId) return;

      dragRef.current = null;
      setDragState(null);

      if (current.isValidHover && current.hoverCoord) {
        commitPiecePlacement(current.piece, current.dockIndex, current.hoverCoord);
      } else {
        soundEngine.playInvalidReturn();
      }
    };

    const handlePointerCancel = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current || e.pointerId !== current.pointerId) return;
      dragRef.current = null;
      setDragState(null);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [commitPiecePlacement, computeHoverFromPointer]);

  const handlePiecePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, piece: DockPiece, dockIndex: number) => {
      if (isResolvingClear || phase !== 'PLAYING') return;
      e.preventDefault();

      // Elevate block above finger on touchscreens so it's never occluded by thumb/finger
      const offsetY = e.pointerType === 'touch' ? -78 : -8;
      const hover = computeHoverFromPointer(piece, e.clientX, e.clientY, offsetY, gridRef.current);

      const initialDrag: DragState = {
        piece,
        dockIndex,
        pointerId: e.pointerId,
        pointerType: e.pointerType,
        clientX: e.clientX,
        clientY: e.clientY,
        offsetY,
        ...hover,
      };

      dragRef.current = initialDrag;
      setDragState(initialDrag);
      soundEngine.playPickup();
    },
    [computeHoverFromPointer, isResolvingClear, phase],
  );

  if (phase === 'TITLE_MENU') {
    return (
      <TitleScreen
        bestScore={bestScore}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onStart={startNewGame}
      />
    );
  }

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#0b0e14] flex flex-col items-center justify-between px-2.5 py-2.5 sm:py-3.5 select-none touch-none">
      {/* Subtle dark neon atmospheric ambient radial */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(14, 116, 144, 0.14), transparent 60%), radial-gradient(circle at 80% 12%, rgba(139, 92, 246, 0.08), transparent 45%)',
        }}
      />

      {/* High-DPI Particle & Shockwave Canvas Overlay */}
      <ParticleCanvas ref={particleRef} />

      {/* Top Header Branding + HUD Meters */}
      <header
        className="relative z-20 flex flex-col gap-2 shrink-0"
        style={{ width: `${dims.boardOuterWidth}px` }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="./icon.svg"
              alt="Block Build icon"
              width={28}
              height={28}
              className="w-7 h-7 rounded-lg shrink-0 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
            />
            <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap">
              Block <span className="text-cyan-400">Build</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="compact" />

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
              title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.09] text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-slate-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-cyan-400" />
              )}
            </button>

            <button
              type="button"
              onClick={startNewGame}
              aria-label="Restart game"
              title="Restart (Esc)"
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.09] text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <RotateCcw className="w-4 h-4 text-slate-200" />
            </button>
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span className="text-xs font-medium text-slate-400">Score</span>
            <AnimatedScore
              value={score}
              className="text-xl sm:text-2xl font-extrabold text-white tracking-tight"
            />
            <AnimatePresence>
              {combo >= 2 && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.75, x: -6 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.18 }}
                  className="font-display text-xs sm:text-sm font-extrabold text-cyan-300 tracking-wide whitespace-nowrap"
                >
                  Combo ×{combo}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-baseline gap-1.5 shrink-0">
            <Trophy className="w-3.5 h-3.5 text-amber-400 self-center" />
            <span className="text-xs font-medium text-amber-400/90">Best</span>
            <span className="font-mono-num text-base sm:text-lg font-bold text-amber-200">
              {bestScore.toLocaleString()}
            </span>
          </div>
        </div>
      </header>

      {/* Center Playfield: 8x8 Grid + 3-Piece Dock */}
      <main className="relative z-10 flex flex-col items-center justify-center gap-3 sm:gap-4 my-auto">
        <GameBoard
          grid={grid}
          boardRef={boardRef}
          cellSize={dims.cellSize}
          cellGap={dims.cellGap}
          dragState={dragState}
          popups={popups}
          shakeKey={shakeKey}
          shakeIntensity={shakeIntensity}
        />

        <BlockDock
          dock={dock}
          grid={grid}
          boardWidth={dims.boardOuterWidth}
          dockHeight={dims.dockHeight}
          draggedDockIndex={dragState?.dockIndex ?? null}
          disabled={isResolvingClear || phase !== 'PLAYING'}
          onPiecePointerDown={handlePiecePointerDown}
        />
      </main>

      {/* Clean Footer Attribution */}
      <footer className="relative z-10 shrink-0 text-[11px] sm:text-xs text-slate-500 font-medium tracking-wide">
        Powered by <span className="text-slate-300">Waney &amp; Co</span>
      </footer>

      {/* Floating Dragged Piece Overlay (1:1 Grid Scale, Smoothly Offset Above Touch) */}
      {dragState && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 z-50 pointer-events-none"
          style={{
            transform: `translate3d(${dragState.clientX}px, ${dragState.clientY + dragState.offsetY}px, 0) translate(-50%, -50%) scale(1.04)`,
            willChange: 'transform',
          }}
        >
          <BlockPieceView
            matrix={dragState.piece.matrix}
            color={dragState.piece.color}
            cellSize={dims.cellSize}
            gap={dims.cellGap}
            isDraggingOverlay
          />
        </div>
      )}

      {/* Game Over Modal */}
      <AnimatePresence>
        {phase === 'GAME_OVER' && (
          <GameOverModal
            score={score}
            bestScore={bestScore}
            isNewBest={isNewBestThisRun}
            linesCleared={totalLinesCleared}
            maxCombo={maxCombo}
            onRestart={startNewGame}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

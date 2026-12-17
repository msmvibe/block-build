export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

export type BlockColorId =
  | 'cyan'
  | 'amber'
  | 'emerald'
  | 'rose'
  | 'cobalt'
  | 'violet'
  | 'tangerine';

export interface BlockTheme {
  id: BlockColorId;
  name: string;
  gradient: string;
  glow: string;
  border: string;
  particleHex: string;
  particleLightHex: string;
}

export type ShapeMatrix = number[][]; // 1 = occupied, 0 = empty

export interface PolyominoTemplate {
  id: string;
  matrix: ShapeMatrix;
  weight: number;
}

export interface DockPiece {
  instanceId: string;
  templateId: string;
  matrix: ShapeMatrix;
  color: BlockColorId;
  placed: boolean;
}

export interface GridCell {
  occupied: boolean;
  color: BlockColorId | null;
  clearing?: boolean;
  justPlaced?: boolean;
}

export type BoardGrid = GridCell[][];

export interface GridCoord {
  row: number;
  col: number;
}

export interface FloatingPopup {
  id: string;
  text: string;
  subtext?: string;
  x: number; // percentage 0-100 across board
  y: number; // percentage 0-100 across board
  tone: 'score' | 'combo' | 'amazing' | 'clear';
  createdAt: number;
}

export interface DragState {
  piece: DockPiece;
  dockIndex: number;
  pointerId: number;
  pointerType: string;
  clientX: number;
  clientY: number;
  offsetY: number; // elevated upward on touch so finger doesn't cover piece
  hoverCoord: GridCoord | null;
  isValidHover: boolean;
  previewClearRows: number[];
  previewClearCols: number[];
}

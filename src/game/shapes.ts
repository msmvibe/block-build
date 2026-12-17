import type { BlockColorId, BlockTheme, DockPiece, PolyominoTemplate } from '../types/game';

export const BLOCK_THEMES: Record<BlockColorId, BlockTheme> = {
  cyan: {
    id: 'cyan',
    name: 'Cyan',
    gradient: 'linear-gradient(145deg, #67E8F9 0%, #06B6D4 45%, #0E7490 100%)',
    glow: 'rgba(34, 211, 238, 0.52)',
    border: 'rgba(165, 243, 252, 0.45)',
    particleHex: '#22D3EE',
    particleLightHex: '#A5F3FC',
  },
  amber: {
    id: 'amber',
    name: 'Amber',
    gradient: 'linear-gradient(145deg, #FDE68A 0%, #F59E0B 45%, #B45309 100%)',
    glow: 'rgba(251, 191, 36, 0.5)',
    border: 'rgba(253, 230, 138, 0.45)',
    particleHex: '#FBBF24',
    particleLightHex: '#FEF3C7',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald',
    gradient: 'linear-gradient(145deg, #6EE7B7 0%, #10B981 45%, #047857 100%)',
    glow: 'rgba(52, 211, 153, 0.5)',
    border: 'rgba(167, 243, 208, 0.45)',
    particleHex: '#34D399',
    particleLightHex: '#D1FAE5',
  },
  rose: {
    id: 'rose',
    name: 'Rose',
    gradient: 'linear-gradient(145deg, #FDA4AF 0%, #F43F5E 45%, #9F1239 100%)',
    glow: 'rgba(251, 113, 133, 0.52)',
    border: 'rgba(254, 205, 211, 0.45)',
    particleHex: '#FB7185',
    particleLightHex: '#FFE4E6',
  },
  cobalt: {
    id: 'cobalt',
    name: 'Cobalt',
    gradient: 'linear-gradient(145deg, #93C5FD 0%, #3B82F6 45%, #1D4ED8 100%)',
    glow: 'rgba(96, 165, 250, 0.52)',
    border: 'rgba(191, 219, 254, 0.45)',
    particleHex: '#60A5FA',
    particleLightHex: '#DBEAFE',
  },
  violet: {
    id: 'violet',
    name: 'Violet',
    gradient: 'linear-gradient(145deg, #C4B5FD 0%, #8B5CF6 45%, #5B21B6 100%)',
    glow: 'rgba(167, 139, 250, 0.52)',
    border: 'rgba(221, 214, 254, 0.45)',
    particleHex: '#A78BFA',
    particleLightHex: '#EDE9FE',
  },
  tangerine: {
    id: 'tangerine',
    name: 'Tangerine',
    gradient: 'linear-gradient(145deg, #FDBA74 0%, #F97316 45%, #C2410C 100%)',
    glow: 'rgba(251, 146, 60, 0.52)',
    border: 'rgba(254, 215, 170, 0.45)',
    particleHex: '#FB923C',
    particleLightHex: '#FFEDD5',
  },
};

export const COLOR_IDS: BlockColorId[] = [
  'cyan',
  'amber',
  'emerald',
  'rose',
  'cobalt',
  'violet',
  'tangerine',
];

export const POLYOMINO_TEMPLATES: PolyominoTemplate[] = [
  // Single & small lines
  { id: 'dot_1', matrix: [[1]], weight: 4 },
  { id: 'line_2h', matrix: [[1, 1]], weight: 7 },
  { id: 'line_2v', matrix: [[1], [1]], weight: 7 },
  { id: 'line_3h', matrix: [[1, 1, 1]], weight: 8 },
  { id: 'line_3v', matrix: [[1], [1], [1]], weight: 8 },
  { id: 'line_4h', matrix: [[1, 1, 1, 1]], weight: 6 },
  { id: 'line_4v', matrix: [[1], [1], [1], [1]], weight: 6 },
  { id: 'line_5h', matrix: [[1, 1, 1, 1, 1]], weight: 4 },
  { id: 'line_5v', matrix: [[1], [1], [1], [1], [1]], weight: 4 },

  // Squares & Rectangles
  {
    id: 'sq_2',
    matrix: [
      [1, 1],
      [1, 1],
    ],
    weight: 9,
  },
  {
    id: 'rect_2x3',
    matrix: [
      [1, 1, 1],
      [1, 1, 1],
    ],
    weight: 4,
  },
  {
    id: 'rect_3x2',
    matrix: [
      [1, 1],
      [1, 1],
      [1, 1],
    ],
    weight: 4,
  },
  {
    id: 'sq_3',
    matrix: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
    weight: 4,
  },

  // Small L corners (3 cells)
  {
    id: 'l_sm_1',
    matrix: [
      [1, 0],
      [1, 1],
    ],
    weight: 6,
  },
  {
    id: 'l_sm_2',
    matrix: [
      [0, 1],
      [1, 1],
    ],
    weight: 6,
  },
  {
    id: 'l_sm_3',
    matrix: [
      [1, 1],
      [1, 0],
    ],
    weight: 6,
  },
  {
    id: 'l_sm_4',
    matrix: [
      [1, 1],
      [0, 1],
    ],
    weight: 6,
  },

  // Big 3x3 L corners (5 cells)
  {
    id: 'l_lg_1',
    matrix: [
      [1, 0, 0],
      [1, 0, 0],
      [1, 1, 1],
    ],
    weight: 4,
  },
  {
    id: 'l_lg_2',
    matrix: [
      [0, 0, 1],
      [0, 0, 1],
      [1, 1, 1],
    ],
    weight: 4,
  },
  {
    id: 'l_lg_3',
    matrix: [
      [1, 1, 1],
      [1, 0, 0],
      [1, 0, 0],
    ],
    weight: 4,
  },
  {
    id: 'l_lg_4',
    matrix: [
      [1, 1, 1],
      [0, 0, 1],
      [0, 0, 1],
    ],
    weight: 4,
  },

  // Classic Tetrominoes (L, J, T, S, Z)
  {
    id: 'l_4a',
    matrix: [
      [1, 0],
      [1, 0],
      [1, 1],
    ],
    weight: 5,
  },
  {
    id: 'l_4b',
    matrix: [
      [0, 1],
      [0, 1],
      [1, 1],
    ],
    weight: 5,
  },
  {
    id: 'l_4c',
    matrix: [
      [1, 1, 1],
      [1, 0, 0],
    ],
    weight: 5,
  },
  {
    id: 'l_4d',
    matrix: [
      [1, 1, 1],
      [0, 0, 1],
    ],
    weight: 5,
  },
  {
    id: 't_1',
    matrix: [
      [1, 1, 1],
      [0, 1, 0],
    ],
    weight: 5,
  },
  {
    id: 't_2',
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    weight: 5,
  },
  {
    id: 't_3',
    matrix: [
      [1, 0],
      [1, 1],
      [1, 0],
    ],
    weight: 4,
  },
  {
    id: 't_4',
    matrix: [
      [0, 1],
      [1, 1],
      [0, 1],
    ],
    weight: 4,
  },
  {
    id: 's_1',
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    weight: 4,
  },
  {
    id: 'z_1',
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    weight: 4,
  },
  {
    id: 's_2',
    matrix: [
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    weight: 4,
  },
  {
    id: 'z_2',
    matrix: [
      [0, 1],
      [1, 1],
      [1, 0],
    ],
    weight: 4,
  },
];

let pieceUidCounter = 0;

function pickWeightedTemplate(pool: PolyominoTemplate[]): PolyominoTemplate {
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * totalWeight;
  for (const item of pool) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return pool[0];
}

export function createDockPiece(template: PolyominoTemplate, color: BlockColorId): DockPiece {
  pieceUidCounter += 1;
  return {
    instanceId: `piece_${Date.now()}_${pieceUidCounter}`,
    templateId: template.id,
    matrix: template.matrix.map((row) => [...row]),
    color,
    placed: false,
  };
}

export function generateRandomRack(existingTemplates?: PolyominoTemplate[]): DockPiece[] {
  const pool = existingTemplates ?? POLYOMINO_TEMPLATES;
  const chosenIds = new Set<string>();
  const chosenColors = new Set<BlockColorId>();
  const pieces: DockPiece[] = [];

  for (let i = 0; i < 3; i++) {
    // Encourage variety across the 3 dock slots
    const filteredPool = pool.filter((t) => !chosenIds.has(t.id));
    const template = pickWeightedTemplate(filteredPool.length > 0 ? filteredPool : pool);
    chosenIds.add(template.id);

    const availableColors = COLOR_IDS.filter((c) => !chosenColors.has(c));
    const colorPool = availableColors.length > 0 ? availableColors : COLOR_IDS;
    const color = colorPool[Math.floor(Math.random() * colorPool.length)];
    chosenColors.add(color);

    pieces.push(createDockPiece(template, color));
  }

  return pieces;
}

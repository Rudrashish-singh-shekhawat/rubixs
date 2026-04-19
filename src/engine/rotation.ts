export const MOVE_FACES = ['R', 'L', 'U', 'D', 'F', 'B'] as const;

export type FaceMove = (typeof MOVE_FACES)[number];
export type MoveSuffix = '' | "'" | '2';
export type Move = `${FaceMove}${MoveSuffix}`;
export type Axis = 'x' | 'y' | 'z';

export interface RotationSpec {
  face: FaceMove;
  axis: Axis;
  layer: -1 | 1;
  turns: 1 | 2;
  direction: -1 | 1;
  angle: number;
}

const FACE_TO_AXIS_LAYER: Record<FaceMove, { axis: Axis; layer: -1 | 1; direction: -1 | 1 }> = {
  R: { axis: 'x', layer: 1, direction: -1 },
  L: { axis: 'x', layer: -1, direction: 1 },
  U: { axis: 'y', layer: 1, direction: 1 },
  D: { axis: 'y', layer: -1, direction: -1 },
  F: { axis: 'z', layer: 1, direction: -1 },
  B: { axis: 'z', layer: -1, direction: 1 },
};

export function isMove(value: string): value is Move {
  return /^([RLUDFB])(2|')?$/.test(value.trim());
}

export function parseMove(value: string): RotationSpec | null {
  const trimmed = value.trim();
  const match = trimmed.match(/^([RLUDFB])(2|')?$/);
  if (!match) {
    return null;
  }

  const face = match[1] as FaceMove;
  const suffix = (match[2] ?? '') as MoveSuffix;
  const turns: 1 | 2 = suffix === '2' ? 2 : 1;
  const isPrime = suffix === "'";

  const { axis, layer, direction: baseDirection } = FACE_TO_AXIS_LAYER[face];
  const direction = (isPrime ? -baseDirection : baseDirection) as -1 | 1;

  return {
    face,
    axis,
    layer,
    turns,
    direction,
    angle: direction * (Math.PI / 2) * turns,
  };
}

export function normalizeMove(value: string): Move | null {
  const trimmed = value.trim();
  return isMove(trimmed) ? (trimmed as Move) : null;
}

export function inverseMove(move: Move): Move {
  if (move.endsWith('2')) {
    return move;
  }
  if (move.endsWith("'")) {
    return move.slice(0, 1) as Move;
  }
  return `${move}'` as Move;
}

export function parseAlgorithm(algorithm: string): Move[] {
  if (!algorithm.trim()) {
    return [];
  }

  return algorithm
    .trim()
    .split(/\s+/)
    .map((token) => normalizeMove(token))
    .filter((move): move is Move => move !== null);
}

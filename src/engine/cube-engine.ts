import { DEFAULT_SCRAMBLE_LENGTH, SOLVED_FACELETS } from '@/src/constants/cube';
import { MOVE_FACES, inverseMove, type FaceMove, type Move } from '@/src/engine/rotation';

const SCRAMBLE_SUFFIXES = ['', "'", '2'] as const;

export class CubeEngine {
  private cube: CubeApi;
  private undoStack: Move[] = [];
  private redoStack: Move[] = [];

  constructor(initialFacelets: string = SOLVED_FACELETS) {
    this.cube = createCube(initialFacelets);
  }

  get facelets(): string {
    return this.cube.asString();
  }

  isSolved(): boolean {
    return this.facelets === SOLVED_FACELETS;
  }

  reset(): void {
    this.cube = createCube(SOLVED_FACELETS);
    this.clearHistory();
  }

  setFromFacelets(facelets: string): void {
    this.cube = createCube(facelets);
    this.clearHistory();
  }

  clearHistory(): void {
    this.undoStack = [];
    this.redoStack = [];
  }

  applyMove(move: Move, options: { recordHistory?: boolean } = {}): void {
    const { recordHistory = true } = options;
    this.cube.move(move);

    if (recordHistory) {
      this.undoStack.push(move);
      this.redoStack = [];
    }
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  peekUndoMove(): Move | null {
    const move = this.undoStack[this.undoStack.length - 1];
    return move ? inverseMove(move) : null;
  }

  peekRedoMove(): Move | null {
    const move = this.redoStack[this.redoStack.length - 1];
    return move ?? null;
  }

  applyUndo(): Move | null {
    const originalMove = this.undoStack.pop();
    if (!originalMove) {
      return null;
    }

    const undoMove = inverseMove(originalMove);
    this.cube.move(undoMove);
    this.redoStack.push(originalMove);
    return undoMove;
  }

  applyRedo(): Move | null {
    const redoMove = this.redoStack.pop();
    if (!redoMove) {
      return null;
    }

    this.cube.move(redoMove);
    this.undoStack.push(redoMove);
    return redoMove;
  }

  generateScramble(length: number = DEFAULT_SCRAMBLE_LENGTH): { moves: Move[]; algorithm: string } {
    const moves: Move[] = [];
    let previousFace: FaceMove | null = null;

    while (moves.length < length) {
      const face = randomItem(MOVE_FACES);
      if (face === previousFace) {
        continue;
      }

      const suffix = randomItem(SCRAMBLE_SUFFIXES);
      moves.push(`${face}${suffix}` as Move);
      previousFace = face;
    }

    return { moves, algorithm: moves.join(' ') };
  }
}

interface CubeApi {
  asString: () => string;
  move: (algorithm: string) => CubeApi;
}

type CubeJsModule = {
  fromString: (facelets: string) => CubeApi;
};

let cubejsModule: CubeJsModule | null = null;
let cubejsLoadFailed = false;

function getCubeJsModule(): CubeJsModule | null {
  if (cubejsLoadFailed) {
    return null;
  }

  if (!cubejsModule) {
    try {
      cubejsModule = require('cubejs') as CubeJsModule;
    } catch (error) {
      cubejsLoadFailed = true;
      console.warn('cubejs runtime unavailable, using static cube fallback.', error);
      return null;
    }
  }

  return cubejsModule;
}

function createCube(facelets: string): CubeApi {
  const module = getCubeJsModule();
  if (module) {
    return module.fromString(facelets);
  }

  let current = facelets;
  const fallbackCube: CubeApi = {
    asString: () => current,
    move: () => fallbackCube,
  };

  return fallbackCube;
}

function randomItem<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

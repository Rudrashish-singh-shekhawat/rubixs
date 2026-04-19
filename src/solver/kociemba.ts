import { parseAlgorithm, type Move } from '@/src/engine/rotation';

let isSolverInitialized = false;

type CubeJsApi = {
  initSolver: () => void;
  fromString: (facelets: string) => { solve: () => string };
};

let cubeApi: CubeJsApi | null = null;

function getCubeApi(): CubeJsApi {
  if (!cubeApi) {
    cubeApi = require('cubejs') as CubeJsApi;
  }
  return cubeApi;
}

function ensureSolverInitialized(): void {
  if (isSolverInitialized) {
    return;
  }
  getCubeApi().initSolver();
  isSolverInitialized = true;
}

export async function solveWithKociemba(facelets: string): Promise<Move[]> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        ensureSolverInitialized();
        const cube = getCubeApi().fromString(facelets);
        const solution = cube.solve();
        resolve(parseAlgorithm(solution));
      } catch (error) {
        reject(error);
      }
    }, 0);
  });
}

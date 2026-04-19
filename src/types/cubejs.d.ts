declare module 'cubejs' {
  export default class Cube {
    static fromString(facelets: string): Cube;
    static random(): Cube;
    static initSolver(): void;

    asString(): string;
    move(algorithm: string): Cube;
    solve(): string;
  }
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CubeEngine } from '@/src/engine/cube-engine';
import { parseMove, type Move } from '@/src/engine/rotation';
import { solveWithKociemba } from '@/src/solver/kociemba';

type MoveOrigin = 'manual' | 'gesture' | 'scramble' | 'solve' | 'undo' | 'redo';

interface MoveJob {
  move: Move;
  origin: MoveOrigin;
  recordHistory: boolean;
}

const SCRAMBLE_HISTORY_LIMIT = 12;

export function useRubiksController() {
  const engineRef = useRef(new CubeEngine());
  const activeJobRef = useRef<MoveJob | null>(null);

  const [facelets, setFacelets] = useState(engineRef.current.facelets);
  const [activeJob, setActiveJob] = useState<MoveJob | null>(null);
  const [queue, setQueue] = useState<MoveJob[]>([]);
  const [isSolving, setIsSolving] = useState(false);
  const [isSolved, setIsSolved] = useState(engineRef.current.isSolved());
  const [statusMessage, setStatusMessage] = useState<string | null>('Ready');
  const [moveCount, setMoveCount] = useState(0);
  const [scrambleHistory, setScrambleHistory] = useState<string[]>([]);
  const [, setHistoryVersion] = useState(0);

  const [elapsedMs, setElapsedMs] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const timerBaseMsRef = useRef(0);
  const timerStartedAtRef = useRef<number | null>(null);

  useEffect(() => {
    activeJobRef.current = activeJob;
  }, [activeJob]);

  useEffect(() => {
    // Run one queued move at a time so the 3D animation and cube state stay in sync.
    if (activeJob || queue.length === 0) {
      return;
    }

    const [nextJob, ...restQueue] = queue;
    setActiveJob(nextJob);
    setQueue(restQueue);
  }, [activeJob, queue]);

  useEffect(() => {
    if (!isTimerRunning) {
      return;
    }

    const interval = setInterval(() => {
      const startedAt = timerStartedAtRef.current ?? Date.now();
      setElapsedMs(timerBaseMsRef.current + (Date.now() - startedAt));
    }, 100);

    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const bumpHistory = useCallback(() => {
    setHistoryVersion((version) => version + 1);
  }, []);

  const startTimer = useCallback(() => {
    if (timerStartedAtRef.current !== null) {
      return;
    }

    timerStartedAtRef.current = Date.now();
    setIsTimerRunning(true);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerStartedAtRef.current === null) {
      return;
    }

    timerBaseMsRef.current += Date.now() - timerStartedAtRef.current;
    timerStartedAtRef.current = null;
    setIsTimerRunning(false);
    setElapsedMs(timerBaseMsRef.current);
  }, []);

  const resetTimer = useCallback(() => {
    timerBaseMsRef.current = 0;
    timerStartedAtRef.current = null;
    setIsTimerRunning(false);
    setElapsedMs(0);
  }, []);

  const isBusy = Boolean(activeJob) || queue.length > 0 || isSolving;

  const enqueueJobs = useCallback((jobs: MoveJob[]) => {
    if (jobs.length === 0) {
      return;
    }
    setQueue((currentQueue) => [...currentQueue, ...jobs]);
  }, []);

  const applyCompletedJob = useCallback(
    (job: MoveJob) => {
      const engine = engineRef.current;

      if (job.origin === 'undo') {
        engine.applyUndo();
      } else if (job.origin === 'redo') {
        engine.applyRedo();
      } else {
        engine.applyMove(job.move, { recordHistory: job.recordHistory });
      }

      setFacelets(engine.facelets);

      if (job.origin === 'manual' || job.origin === 'gesture') {
        setMoveCount((count) => count + 1);
        startTimer();
      }

      if (job.origin === 'undo') {
        setMoveCount((count) => Math.max(0, count - 1));
      }

      if (job.origin === 'redo') {
        setMoveCount((count) => count + 1);
      }

      if (job.recordHistory || job.origin === 'undo' || job.origin === 'redo') {
        bumpHistory();
      }

      const solved = engine.isSolved();
      setIsSolved(solved);

      if (solved) {
        stopTimer();
        setStatusMessage(job.origin === 'solve' ? 'Cube auto-solved.' : 'Solved! Nice work.');
      } else if (job.origin === 'scramble') {
        setStatusMessage('Scrambled and ready.');
      } else if (job.origin === 'manual' || job.origin === 'gesture') {
        setStatusMessage(null);
      }
    },
    [bumpHistory, startTimer, stopTimer]
  );

  const onAnimationComplete = useCallback(() => {
    const job = activeJobRef.current;
    if (!job) {
      return;
    }

    applyCompletedJob(job);
    setActiveJob(null);
  }, [applyCompletedJob]);

  const queueMove = useCallback(
    (move: Move, origin: 'manual' | 'gesture' = 'manual') => {
      if (!parseMove(move)) {
        return;
      }

      enqueueJobs([
        {
          move,
          origin,
          recordHistory: true,
        },
      ]);
    },
    [enqueueJobs]
  );

  const scramble = useCallback(() => {
    if (isBusy) {
      return;
    }

    const engine = engineRef.current;
    engine.clearHistory();
    bumpHistory();

    const scrambleData = engine.generateScramble();

    setScrambleHistory((current) => [scrambleData.algorithm, ...current].slice(0, SCRAMBLE_HISTORY_LIMIT));
    setMoveCount(0);
    setStatusMessage('Scrambling...');
    setIsSolved(false);
    resetTimer();

    const jobs = scrambleData.moves.map<MoveJob>((move) => ({
      move,
      origin: 'scramble',
      recordHistory: false,
    }));

    enqueueJobs(jobs);
  }, [bumpHistory, enqueueJobs, isBusy, resetTimer]);

  const reset = useCallback(() => {
    if (isBusy) {
      return;
    }

    const engine = engineRef.current;
    engine.reset();
    bumpHistory();

    setQueue([]);
    setActiveJob(null);
    activeJobRef.current = null;

    setFacelets(engine.facelets);
    setMoveCount(0);
    setIsSolved(true);
    setStatusMessage('Cube reset to solved state.');
    resetTimer();
  }, [bumpHistory, isBusy, resetTimer]);

  const undo = useCallback(() => {
    if (isBusy) {
      return;
    }

    const undoMove = engineRef.current.peekUndoMove();
    if (!undoMove) {
      return;
    }

    enqueueJobs([
      {
        move: undoMove,
        origin: 'undo',
        recordHistory: false,
      },
    ]);
  }, [enqueueJobs, isBusy]);

  const redo = useCallback(() => {
    if (isBusy) {
      return;
    }

    const redoMove = engineRef.current.peekRedoMove();
    if (!redoMove) {
      return;
    }

    enqueueJobs([
      {
        move: redoMove,
        origin: 'redo',
        recordHistory: false,
      },
    ]);
  }, [enqueueJobs, isBusy]);

  const solve = useCallback(async () => {
    if (isBusy) {
      return;
    }

    const engine = engineRef.current;
    if (engine.isSolved()) {
      setStatusMessage('Cube is already solved.');
      return;
    }

    setIsSolving(true);
    setStatusMessage('Computing Kociemba solution...');
    stopTimer();
    engine.clearHistory();
    bumpHistory();

    try {
      const moves = await solveWithKociemba(engine.facelets);
      if (moves.length === 0) {
        setStatusMessage('Cube is already solved.');
      } else {
        setStatusMessage(`Applying ${moves.length} solution moves...`);
        const jobs = moves.map<MoveJob>((move) => ({
          move,
          origin: 'solve',
          recordHistory: false,
        }));
        enqueueJobs(jobs);
      }
    } catch (error) {
      setStatusMessage('Solver failed. Try again after another scramble.');
      console.error(error);
    } finally {
      setIsSolving(false);
    }
  }, [bumpHistory, enqueueJobs, isBusy, stopTimer]);

  return useMemo(
    () => ({
      facelets,
      activeMove: activeJob?.move ?? null,
      isBusy,
      isSolving,
      isSolved,
      statusMessage,
      elapsedMs,
      moveCount,
      scrambleHistory,
      canUndo: engineRef.current.canUndo(),
      canRedo: engineRef.current.canRedo(),
      onAnimationComplete,
      queueMove,
      scramble,
      reset,
      solve,
      undo,
      redo,
    }),
    [
      activeJob,
      elapsedMs,
      facelets,
      isBusy,
      isSolved,
      isSolving,
      moveCount,
      onAnimationComplete,
      queueMove,
      redo,
      reset,
      scramble,
      scrambleHistory,
      solve,
      statusMessage,
      undo,
    ]
  );
}

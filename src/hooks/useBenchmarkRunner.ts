import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BenchmarkCellResult,
  BenchmarkRequest,
  BenchmarkWorkerMessage,
} from '../workers/benchmark.worker';

export interface BenchmarkProgress {
  completed: number;
  total: number;
  currentAlgorithm: string;
  currentSize: number;
}

/**
 * React hook wrapping the dedicated Benchmark Web Worker.
 * Ensures UI remains 100% responsive and cleans up/terminates workers on cancel or unmount.
 */
export function useBenchmarkRunner() {
  const workerRef = useRef<Worker | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState<BenchmarkProgress | null>(null);
  const [results, setResults] = useState<BenchmarkCellResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const terminateWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => terminateWorker();
  }, [terminateWorker]);

  const runBenchmark = useCallback(
    (request: BenchmarkRequest) => {
      terminateWorker();
      setError(null);
      setResults([]);
      setIsRunning(true);
      setProgress({
        completed: 0,
        total: request.algorithms.length * request.sizes.length,
        currentAlgorithm: request.algorithms[0] ?? '',
        currentSize: request.sizes[0] ?? 0,
      });

      const worker = new Worker(
        new URL('../workers/benchmark.worker.ts', import.meta.url),
        { type: 'module' },
      );
      workerRef.current = worker;

      worker.onmessage = (event: MessageEvent<BenchmarkWorkerMessage>) => {
        const msg = event.data;
        if (msg.type === 'progress') {
          setProgress({
            completed: msg.completed,
            total: msg.total,
            currentAlgorithm: msg.currentAlgorithm,
            currentSize: msg.currentSize,
          });
        } else if (msg.type === 'done') {
          setResults(msg.results);
          setIsRunning(false);
          setProgress(null);
          terminateWorker();
        } else if (msg.type === 'error') {
          setError(msg.message);
          setIsRunning(false);
          setProgress(null);
          terminateWorker();
        }
      };

      worker.onerror = (err) => {
        setError(err.message || 'Benchmark Web Worker encountered an error.');
        setIsRunning(false);
        setProgress(null);
        terminateWorker();
      };

      worker.postMessage(request);
    },
    [terminateWorker],
  );

  const cancelBenchmark = useCallback(() => {
    terminateWorker();
    setIsRunning(false);
    setProgress(null);
  }, [terminateWorker]);

  return {
    isRunning,
    progress,
    results,
    error,
    runBenchmark,
    cancelBenchmark,
  };
}

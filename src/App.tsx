import { useEffect, useState } from 'react';
import { AppHeader } from './components/layout/AppHeader';
import { BenchmarkPage } from './pages/BenchmarkPage';
import { ComparePage } from './pages/ComparePage';
import { VisualizerPage } from './pages/VisualizerPage';
import type { AppView } from './types/algorithm';

/**
 * Root App Shell managing top-level navigation (Trace / Benchmark / Compare)
 * in a clean, light-mode-only developer profiler layout.
 */
export function App() {
  const [activeView, setActiveView] = useState<AppView>('visualizer');
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);

  // Ensure any stale `.dark` class from an earlier build is cleared
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  return (
    <div className="min-h-dvh bg-[var(--color-background)] text-[var(--color-ink)]">
      {/* Accessible Skip Link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-[var(--color-primary)] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--color-on-primary)]"
      >
        Skip to main content
      </a>

      <AppHeader
        activeView={activeView}
        onChangeView={setActiveView}
        showShortcuts={showShortcuts}
        onToggleShortcuts={() => setShowShortcuts((prev) => !prev)}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-[1440px] px-3 py-3 sm:px-4 lg:px-6"
      >
        {activeView === 'visualizer' && <VisualizerPage />}
        {activeView === 'benchmark' && <BenchmarkPage />}
        {activeView === 'compare' && <ComparePage />}
      </main>
    </div>
  );
}

export default App;

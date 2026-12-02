import { AnimatePresence, motion } from 'framer-motion';
import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import CharacterSelectionPage from './pages/CharacterSelectionPage';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

// The studio pulls in MediaPipe — load it only when needed.
const DrawingStudio = lazy(() => import('./pages/DrawingStudio'));

function Page({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      // opacity only: transforms/filters on an ancestor would break position:fixed children
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function StudioFallback() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="size-10 animate-spin rounded-full border-2 border-primary border-t-transparent" role="status" aria-label="Loading studio" />
    </div>
  );
}

export default function App() {
  const location = useLocation();
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0 });
  }, [location.pathname, location.hash]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Page><Home /></Page>} />
        <Route path="/characters" element={<Page><CharacterSelectionPage /></Page>} />
        <Route
          path="/studio/:characterId"
          element={
            <Page>
              <Suspense fallback={<StudioFallback />}>
                <DrawingStudio />
              </Suspense>
            </Page>
          }
        />
        <Route path="*" element={<Page><NotFound /></Page>} />
      </Routes>
    </AnimatePresence>
  );
}

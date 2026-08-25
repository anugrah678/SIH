import { lazy, Suspense, useState } from 'react';
import { List, Moon, ShieldCheck, Sun, X } from '@phosphor-icons/react';
import { LandingView } from './features/landing/LandingView';
import type { ViewName } from './types/api';

const PersonnelCheckIn = lazy(() => import('./features/checkin/PersonnelCheckIn').then((module) => ({ default: module.PersonnelCheckIn })));
const WelfareDashboard = lazy(() => import('./features/dashboard/WelfareDashboard').then((module) => ({ default: module.WelfareDashboard })));

const viewFromHash = (): ViewName => {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'dashboard' || hash === 'checkin') return hash;
  return 'landing';
};

function App() {
  const [view, setView] = useState<ViewName>(viewFromHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  function navigate(nextView: ViewName) {
    setView(nextView);
    setMenuOpen(false);
    window.history.pushState(null, '', nextView === 'landing' ? window.location.pathname : `#${nextView}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <main data-theme={theme} className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-[var(--page)] text-[var(--text)] transition-colors duration-300">
      <a href="#main-content" className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[#101811] focus:translate-y-0">Skip to content</a>

      <header className="fixed inset-x-0 top-0 z-[70] px-4 pt-3 sm:px-6">
        <nav aria-label="Primary navigation" className="mx-auto flex h-16 max-w-[1500px] items-center justify-between rounded-full border border-[var(--line)] bg-[color:var(--nav)] px-4 shadow-[0_16px_50px_rgba(10,24,18,.12)] backdrop-blur-xl sm:px-5">
          <button onClick={() => navigate('landing')} className="flex items-center gap-3 font-semibold tracking-[0.08em] text-[var(--text)]">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--accent)] text-[#101811]"><ShieldCheck size={20} weight="fill" /></span>
            KAVACH
          </button>

          <div className="hidden items-center gap-1 lg:flex">
            {view === 'landing' && <><a href="#platform" className="rounded-full px-4 py-2 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--soft)] hover:text-[var(--text)]">Platform</a><a href="#privacy" className="rounded-full px-4 py-2 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--soft)] hover:text-[var(--text)]">Privacy</a></>}
            <button onClick={() => navigate('dashboard')} aria-current={view === 'dashboard' ? 'page' : undefined} className={`rounded-full px-4 py-2 text-sm transition-colors ${view === 'dashboard' ? 'bg-[var(--soft)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}>Officer overview</button>
            <button onClick={() => navigate('checkin')} aria-current={view === 'checkin' ? 'page' : undefined} className={`rounded-full px-4 py-2 text-sm transition-colors ${view === 'checkin' ? 'bg-[var(--soft)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}>Personnel check-in</button>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setTheme((value) => value === 'light' ? 'dark' : 'light')} aria-label={`Use ${theme === 'light' ? 'dark' : 'light'} theme`} className="rounded-full border border-[var(--line)] p-2.5 text-[var(--text)] transition-colors hover:bg-[var(--soft)]">{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button>
            {view !== 'dashboard' && <button onClick={() => navigate('dashboard')} className="hidden whitespace-nowrap rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[#101811] active:scale-[0.98] sm:inline-flex">Officer demo</button>}
            {view === 'dashboard' && <button onClick={() => navigate('checkin')} className="hidden whitespace-nowrap rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[#101811] active:scale-[0.98] sm:inline-flex">Private check-in</button>}
            <button onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-label="Toggle navigation" className="rounded-full border border-[var(--line)] p-2.5 text-[var(--text)] lg:hidden">{menuOpen ? <X size={20} /> : <List size={20} />}</button>
          </div>
        </nav>

        {menuOpen && (
          <div className="mx-auto mt-2 max-w-[1500px] rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3 shadow-xl lg:hidden">
            <button onClick={() => navigate('landing')} className="block w-full rounded-xl px-4 py-3 text-left text-sm text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--text)]">Public website</button>
            <button onClick={() => navigate('dashboard')} className="block w-full rounded-xl px-4 py-3 text-left text-sm text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--text)]">Officer overview</button>
            <button onClick={() => navigate('checkin')} className="block w-full rounded-xl px-4 py-3 text-left text-sm text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--text)]">Personnel check-in</button>
          </div>
        )}
      </header>

      <div id="main-content">
        {view === 'landing' && <LandingView onNavigate={navigate} />}
        <Suspense fallback={<div className="grid min-h-[75dvh] place-items-center pt-24 text-[var(--muted)]">Opening secure view…</div>}>
          {view === 'dashboard' && <WelfareDashboard />}
          {view === 'checkin' && <PersonnelCheckIn />}
        </Suspense>
      </div>
    </main>
  );
}

export default App;

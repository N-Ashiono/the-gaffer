import { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';

// Pages
import Home from './pages/Home';
import Fees from './pages/Fees';
import Laundry from './pages/Laundry';
import Stats from './pages/Stats';
import Fixtures from './pages/Fixtures';
import FixtureForm from './pages/FixtureForm';
import FixtureDetail from './pages/FixtureDetail';
import Settings from './pages/Settings';

export default function App() {
  const [themeSetting, setThemeSetting] = useState<'light' | 'dark' | 'system'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
    return 'system'; // default to system on startup
  });

  // Apply theme class to document element on theme state change
  useEffect(() => {
    const root = document.documentElement;
    
    const applyTheme = (resolvedTheme: 'light' | 'dark') => {
      if (resolvedTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    if (themeSetting === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      // Apply initial system preference
      applyTheme(mediaQuery.matches ? 'dark' : 'light');
      
      const handleChange = (e: MediaQueryListEvent) => {
        applyTheme(e.matches ? 'dark' : 'light');
      };
      
      mediaQuery.addEventListener('change', handleChange);
      return () => {
        mediaQuery.removeEventListener('change', handleChange);
      };
    } else {
      applyTheme(themeSetting);
    }
    
    localStorage.setItem('theme', themeSetting);
  }, [themeSetting]);

  // Sync state if theme is toggled elsewhere (e.g., inside the Settings page)
  useEffect(() => {
    const handleThemeSync = () => {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light' || saved === 'system') {
        setThemeSetting(saved);
      }
    };
    window.addEventListener('gaffer_theme_updated', handleThemeSync);
    return () => {
      window.removeEventListener('gaffer_theme_updated', handleThemeSync);
    };
  }, []);

  return (
    <Router>
      <div id="app-root" className="min-h-screen flex bg-[var(--chalk)] text-[var(--text)] transition-colors duration-250">
        
        {/* Desktop Left Sidebar */}
        <Sidebar />

        {/* Mobile Bottom Navigation Bar */}
        <BottomNav />

        {/* Main Content Area */}
        <main 
          id="main-content-layout"
          className="flex-1 min-h-screen w-full md:pl-[240px] p-4 md:p-8 pb-40 md:pb-24 transition-all duration-300"
        >
          {/* Inner content view container */}
          <div className="w-full max-w-5xl mx-auto">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/fees" element={<Fees />} />
              <Route path="/laundry" element={<Laundry />} />
              <Route path="/stats" element={<Stats />} />
              <Route path="/fixtures" element={<Fixtures />} />
              <Route path="/fixtures/new" element={<FixtureForm />} />
              <Route path="/fixtures/:id" element={<FixtureDetail />} />
              <Route path="/fixtures/:id/edit" element={<FixtureForm />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>
        </main>
        
      </div>
    </Router>
  );
}

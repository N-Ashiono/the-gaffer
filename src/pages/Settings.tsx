import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Settings, 
  Trash2, 
  Save, 
  Building2, 
  User, 
  Coins, 
  Gauge, 
  Palette, 
  ShieldAlert,
  CheckCircle2,
  Sun,
  Moon,
  Monitor,
  Calendar,
  Play,
  Square,
  Database,
  CloudLightning,
  Copy,
  Check,
  RefreshCw,
  UploadCloud,
  DownloadCloud
} from 'lucide-react';
import { 
  getSettings, 
  saveSettings, 
  resetAllData, 
  AppSettings, 
  getPlayers, 
  savePlayers, 
  getLaundry, 
  saveLaundry, 
  Player, 
  LaundryState 
} from '../data/seed';
import {
  testSupabaseConnection,
  pushToSupabase,
  pullFromSupabase,
  getSupabaseCredentials
} from '../data/supabase';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<'light' | 'dark' | 'system'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark' | 'system') || 'system';
  });
  const [isSeasonActive, setIsSeasonActive] = useState(() => {
    return localStorage.getItem('gaffer_season_active') !== 'false';
  });
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);

  // Supabase Integration States (Central Database run by the Gaffer)
  const [isAutoSync, setIsAutoSync] = useState(() => localStorage.getItem('gaffer_supabase_autosync') === 'true');
  const [connectionStatus, setConnectionStatus] = useState<{ checked: boolean; loading: boolean; success?: boolean; message?: string }>({
    checked: false,
    loading: false
  });
  const [syncStatus, setSyncStatus] = useState<{ loading: boolean; success?: boolean; message?: string; type?: 'push' | 'pull' }>({
    loading: false
  });
  const [sqlCopied, setSqlCopied] = useState(false);

  // Test connection helper for central pre-configured database
  const handleTestSupabaseConnection = async () => {
    const creds = getSupabaseCredentials();
    if (!creds.hasCredentials) {
      setConnectionStatus({
        checked: true,
        loading: false,
        success: false,
        message: 'Database connection parameters (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) are not set in the environment variables yet.'
      });
      return;
    }

    setConnectionStatus({ checked: false, loading: true });
    try {
      const result = await testSupabaseConnection(creds.url, creds.key);
      setConnectionStatus({
        checked: true,
        loading: false,
        success: result.success,
        message: result.message
      });
    } catch (err: any) {
      setConnectionStatus({
        checked: true,
        loading: false,
        success: false,
        message: err?.message || 'Connection test failed.'
      });
    }
  };

  // Push local data to Supabase
  const handlePushToSupabase = async () => {
    setSyncStatus({ loading: true, type: 'push' });
    try {
      const result = await pushToSupabase();
      setSyncStatus({
        loading: false,
        success: result.success,
        message: result.message,
        type: 'push'
      });
    } catch (err: any) {
      setSyncStatus({
        loading: false,
        success: false,
        message: err?.message || 'Failed to push data.',
        type: 'push'
      });
    }
  };

  // Pull data from Supabase
  const handlePullFromSupabase = async () => {
    setSyncStatus({ loading: true, type: 'pull' });
    try {
      const result = await pullFromSupabase();
      setSyncStatus({
        loading: false,
        success: result.success,
        message: result.message,
        type: 'pull'
      });
      if (result.success) {
        // Reload page settings state
        setSettings(getSettings());
      }
    } catch (err: any) {
      setSyncStatus({
        loading: false,
        success: false,
        message: err?.message || 'Failed to pull data.',
        type: 'pull'
      });
    }
  };

  const sqlSchemaCode = `-- Create tables for Gaffer Sunday League Manager

-- 1. Players Table
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  fees_balance NUMERIC NOT NULL DEFAULT 0,
  goals INTEGER NOT NULL DEFAULT 0,
  assists INTEGER NOT NULL DEFAULT 0,
  appearances INTEGER NOT NULL DEFAULT 0,
  yellow_cards INTEGER NOT NULL DEFAULT 0,
  red_cards INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 2. Fixtures Table
CREATE TABLE IF NOT EXISTS fixtures (
  id TEXT PRIMARY KEY,
  opponent TEXT NOT NULL,
  date DATE NOT NULL,
  home_or_away TEXT NOT NULL,
  venue TEXT NOT NULL,
  result TEXT,
  lineup TEXT[], -- Array of player names
  scorers TEXT[], -- Array of player names
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 3. Laundry Table
CREATE TABLE IF NOT EXISTS laundry (
  id TEXT PRIMARY KEY DEFAULT 'current_state',
  current_idx INTEGER NOT NULL DEFAULT 0,
  history TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 4. Settings Table
CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY DEFAULT 'app_settings',
  club_name TEXT NOT NULL,
  gaffer_name TEXT NOT NULL,
  currency TEXT NOT NULL,
  starting_xi_fee NUMERIC NOT NULL,
  substitute_fee NUMERIC NOT NULL,
  training_fee NUMERIC NOT NULL,
  home_kit_color TEXT NOT NULL,
  away_kit_color TEXT NOT NULL,
  squad_status TEXT NOT NULL,
  app_version TEXT NOT NULL,
  est_year TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- ===================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ===================================================
-- If you enabled Row Level Security (RLS) on your tables, 
-- you MUST run the following statements to allow public/anonymous 
-- clients using your Anon key to view and update the league data:

-- Enable RLS on all tables
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE fixtures ENABLE ROW LEVEL SECURITY;
ALTER TABLE laundry ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Create policies for players
DROP POLICY IF EXISTS "Enable all access for anonymous players" ON players;
CREATE POLICY "Enable all access for anonymous players" ON players FOR ALL TO anon USING (true) WITH CHECK (true);

-- Create policies for fixtures
DROP POLICY IF EXISTS "Enable all access for anonymous fixtures" ON fixtures;
CREATE POLICY "Enable all access for anonymous fixtures" ON fixtures FOR ALL TO anon USING (true) WITH CHECK (true);

-- Create policies for laundry
DROP POLICY IF EXISTS "Enable all access for anonymous laundry" ON laundry;
CREATE POLICY "Enable all access for anonymous laundry" ON laundry FOR ALL TO anon USING (true) WITH CHECK (true);

-- Create policies for settings
DROP POLICY IF EXISTS "Enable all access for anonymous settings" ON settings;
CREATE POLICY "Enable all access for anonymous settings" ON settings FOR ALL TO anon USING (true) WITH CHECK (true);`;

  const handleCopySql = () => {
    navigator.clipboard.writeText(sqlSchemaCode);
    setSqlCopied(true);
    setTimeout(() => setSqlCopied(false), 2000);
  };

  // Start a new season: Shuffles kit/laundry order, resets index to 0, clears laundry history
  const handleStartNewSeason = () => {
    const currentPlayers = getPlayers();
    if (currentPlayers.length === 0) {
      setSaveStatus('Cannot start season: Add players to squad first!');
      setTimeout(() => setSaveStatus(null), 3500);
      return;
    }

    // Shuffling the squad list to automatically randomize the laundry rota queue order
    const shuffled = [...currentPlayers];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    savePlayers(shuffled);

    // Reset current turn index to 0, and wipe history
    const resetLaundry: LaundryState = {
      currentIdx: 0,
      history: []
    };
    saveLaundry(resetLaundry);

    localStorage.setItem('gaffer_laundry_randomised', 'true');
    localStorage.setItem('gaffer_season_active', 'true');
    setIsSeasonActive(true);

    setSaveStatus('New season started successfully! Kit rota randomized and reset.');
    setTimeout(() => {
      setSaveStatus(null);
    }, 4000);

    window.dispatchEvent(new Event('gaffer_season_state_changed'));
    window.dispatchEvent(new Event('gaffer_settings_updated'));
  };

  // End season: Deactivates laundry queue advances/actions
  const handleEndSeason = () => {
    localStorage.setItem('gaffer_season_active', 'false');
    setIsSeasonActive(false);

    setSaveStatus('Active season ended. Laundry queue is now paused.');
    setTimeout(() => {
      setSaveStatus(null);
    }, 4000);

    window.dispatchEvent(new Event('gaffer_season_state_changed'));
    window.dispatchEvent(new Event('gaffer_settings_updated'));
  };

  // Load settings and theme listener on mount
  useEffect(() => {
    setSettings(getSettings());

    const handleThemeSync = () => {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light' || saved === 'system') {
        setCurrentTheme(saved);
      }
    };
    window.addEventListener('gaffer_theme_updated', handleThemeSync);
    return () => {
      window.removeEventListener('gaffer_theme_updated', handleThemeSync);
    };
  }, []);

  if (!settings) {
    return (
      <div className="flex justify-center items-center h-64 text-slate-500 font-medium">
        Loading settings...
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(settings);
    setSaveStatus('Settings saved successfully!');
    
    // Auto clear status after 3 seconds
    setTimeout(() => {
      setSaveStatus(null);
    }, 3000);

    // Trigger standard custom event so components listening to settings update themselves
    window.dispatchEvent(new Event('gaffer_settings_updated'));
  };

  const handleResetData = () => {
    resetAllData();
    setSettings(getSettings());
    setShowConfirmReset(false);
    setSaveStatus('All data reset to defaults!');
    setTimeout(() => {
      setSaveStatus(null);
    }, 3000);
    window.dispatchEvent(new Event('gaffer_settings_updated'));
  };

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings(prev => prev ? { ...prev, [key]: value } : null);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="fade-in flex flex-col gap-6 pb-24"
    >
      {/* Page Title Header with Theme Appearance Dropdown Menu */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 relative">
        <div className="flex items-center gap-2">
          <Settings size={22} className="text-emerald-800" />
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100 m-0">
            App Settings
          </h2>
        </div>

        {/* Theme Appearance Dropdown Menu */}
        <div className="relative" id="theme-menu-container">
          <button
            type="button"
            id="btn-theme-menu-trigger"
            onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-95"
          >
            {currentTheme === 'light' && (
              <>
                <Sun size={14} className="text-amber-500" />
                <span>Light</span>
              </>
            )}
            {currentTheme === 'dark' && (
              <>
                <Moon size={14} className="text-indigo-400" />
                <span>Dark</span>
              </>
            )}
            {currentTheme === 'system' && (
              <>
                <Monitor size={14} className="text-blue-500" />
                <span>System</span>
              </>
            )}
            <span className="text-[10px] text-slate-400">▼</span>
          </button>

          {isThemeMenuOpen && (
            <>
              {/* Backdrop to close menu on click outside */}
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setIsThemeMenuOpen(false)} 
              />
              <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 py-2 shadow-lg z-50 animate-fade-in">
                <div className="px-3 py-1.5 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700/50 mb-1">
                  Appearance Mode
                </div>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('theme', 'light');
                    window.dispatchEvent(new Event('gaffer_theme_updated'));
                    setIsThemeMenuOpen(false);
                  }}
                  className={`w-full px-4 py-2 text-xs font-semibold uppercase tracking-wider flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                    currentTheme === 'light'
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
                  }`}
                >
                  <Sun size={14} className="text-amber-500 shrink-0" />
                  Light Mode
                </button>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('theme', 'dark');
                    window.dispatchEvent(new Event('gaffer_theme_updated'));
                    setIsThemeMenuOpen(false);
                  }}
                  className={`w-full px-4 py-2 text-xs font-semibold uppercase tracking-wider flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                    currentTheme === 'dark'
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
                  }`}
                >
                  <Moon size={14} className="text-indigo-400 shrink-0" />
                  Dark Mode
                </button>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('theme', 'system');
                    window.dispatchEvent(new Event('gaffer_theme_updated'));
                    setIsThemeMenuOpen(false);
                  }}
                  className={`w-full px-4 py-2 text-xs font-semibold uppercase tracking-wider flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                    currentTheme === 'system'
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
                  }`}
                >
                  <Monitor size={14} className="text-blue-500 shrink-0" />
                  System Default
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (Forms) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Section 1: Club Profile */}
          <div className="m3-card bg-white p-6 flex flex-col gap-6">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wide">
              <Building2 size={16} className="text-slate-500" />
              Club Profile
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-1">
              {/* Club Name Input with top-border label */}
              <div className="relative">
                <label className="absolute -top-2.5 left-3.5 bg-white dark:bg-[#151F32] px-1.5 rounded-md text-[10px] font-bold text-slate-500 dark:text-emerald-400 tracking-wider transition-colors">
                  Club Name
                </label>
                <input
                  type="text"
                  value={settings.clubName}
                  onChange={(e) => updateSetting('clubName', e.target.value)}
                  className="w-full px-3.5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 bg-white dark:bg-[#1E293B] focus:outline-none focus:ring-1 focus:ring-emerald-700 dark:focus:ring-emerald-500 focus:border-emerald-700 dark:focus:border-emerald-500"
                  placeholder="e.g. Park Road F.C."
                  required
                />
              </div>

              {/* Gaffer / Manager Name Input */}
              <div className="relative">
                <label className="absolute -top-2.5 left-3.5 bg-white dark:bg-[#151F32] px-1.5 rounded-md text-[10px] font-bold text-slate-500 dark:text-emerald-400 tracking-wider transition-colors">
                  Gaffer / Manager Name
                </label>
                <input
                  type="text"
                  value={settings.gafferName}
                  onChange={(e) => updateSetting('gafferName', e.target.value)}
                  className="w-full px-3.5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 bg-white dark:bg-[#1E293B] focus:outline-none focus:ring-1 focus:ring-emerald-700 dark:focus:ring-emerald-500 focus:border-emerald-700 dark:focus:border-emerald-500"
                  placeholder="e.g. Gaffer"
                  required
                />
              </div>

              {/* Base Currency Select */}
              <div className="relative md:col-span-2">
                <label className="absolute -top-2.5 left-3.5 bg-white dark:bg-[#151F32] px-1.5 rounded-md text-[10px] font-bold text-slate-500 dark:text-emerald-400 tracking-wider transition-colors">
                  Base Currency
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) => updateSetting('currency', e.target.value)}
                  className="w-full px-3.5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 bg-white dark:bg-[#1E293B] focus:outline-none focus:ring-1 focus:ring-emerald-700 dark:focus:ring-emerald-500 focus:border-emerald-700 dark:focus:border-emerald-500 appearance-none cursor-pointer"
                >
                  <option value="£">£ (GBP - Pounds)</option>
                  <option value="$">$ (USD - Dollars)</option>
                  <option value="€">€ (EUR - Euros)</option>
                  <option value="¥">¥ (JPY - Yen)</option>
                  <option value="R">R (ZAR - Rands)</option>
                  <option value="kr">kr (SEK - Kroner)</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 dark:text-slate-300">
                  ▼
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Global Fee Rules */}
          <div className="m3-card bg-white p-6 flex flex-col gap-5">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wide m-0">
                <Coins size={16} className="text-slate-500" />
                Global Fee Rules
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Set default amounts for typical matchday and training sessions. These presets populate the player fee charging menu automatically.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-1">
              {/* Starting XI Fee */}
              <div className="relative">
                <label className="absolute -top-2.5 left-3.5 bg-white dark:bg-[#151F32] px-1.5 rounded-md text-[10px] font-bold text-slate-500 dark:text-emerald-400 tracking-wider transition-colors">
                  Starting XI Fee ({settings.currency})
                </label>
                <input
                  type="number"
                  value={settings.startingXiFee}
                  onChange={(e) => updateSetting('startingXiFee', Number(e.target.value))}
                  className="w-full px-3.5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 bg-white dark:bg-[#1E293B] focus:outline-none focus:ring-1 focus:ring-emerald-700 dark:focus:ring-emerald-500 focus:border-emerald-700 dark:focus:border-emerald-500"
                  min="0"
                  required
                />
              </div>

              {/* Substitute Fee */}
              <div className="relative">
                <label className="absolute -top-2.5 left-3.5 bg-white dark:bg-[#151F32] px-1.5 rounded-md text-[10px] font-bold text-slate-500 dark:text-emerald-400 tracking-wider transition-colors">
                  Substitute Fee ({settings.currency})
                </label>
                <input
                  type="number"
                  value={settings.substituteFee}
                  onChange={(e) => updateSetting('substituteFee', Number(e.target.value))}
                  className="w-full px-3.5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 bg-white dark:bg-[#1E293B] focus:outline-none focus:ring-1 focus:ring-emerald-700 dark:focus:ring-emerald-500 focus:border-emerald-700 dark:focus:border-emerald-500"
                  min="0"
                  required
                />
              </div>

              {/* Training Fee */}
              <div className="relative">
                <label className="absolute -top-2.5 left-3.5 bg-white dark:bg-[#151F32] px-1.5 rounded-md text-[10px] font-bold text-slate-500 dark:text-emerald-400 tracking-wider transition-colors">
                  Training Fee ({settings.currency})
                </label>
                <input
                  type="number"
                  value={settings.trainingFee}
                  onChange={(e) => updateSetting('trainingFee', Number(e.target.value))}
                  className="w-full px-3.5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 bg-white dark:bg-[#1E293B] focus:outline-none focus:ring-1 focus:ring-emerald-700 dark:focus:ring-emerald-500 focus:border-emerald-700 dark:focus:border-emerald-500"
                  min="0"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 3: Kit & Match Details */}
          <div className="m3-card bg-white p-6 flex flex-col gap-5">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wide m-0">
                <Palette size={16} className="text-slate-500" />
                Kit &amp; Match Details
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Manage colors and details of your team kits to display during tactics line-up or match preparation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-1">
              {/* Home Kit Description */}
              <div className="relative">
                <label className="absolute -top-2.5 left-3.5 bg-white dark:bg-[#151F32] px-1.5 rounded-md text-[10px] font-bold text-slate-500 dark:text-emerald-400 tracking-wider transition-colors">
                  Home Kit Description
                </label>
                <input
                  type="text"
                  value={settings.homeKitColor}
                  onChange={(e) => updateSetting('homeKitColor', e.target.value)}
                  className="w-full px-3.5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 bg-white dark:bg-[#1E293B] focus:outline-none focus:ring-1 focus:ring-emerald-700 dark:focus:ring-emerald-500 focus:border-emerald-700 dark:focus:border-emerald-500"
                  placeholder="e.g. #2D6A4F"
                  required
                />
              </div>

              {/* Away Kit Description */}
              <div className="relative">
                <label className="absolute -top-2.5 left-3.5 bg-white dark:bg-[#151F32] px-1.5 rounded-md text-[10px] font-bold text-slate-500 dark:text-emerald-400 tracking-wider transition-colors">
                  Away Kit Description
                </label>
                <input
                  type="text"
                  value={settings.awayKitColor}
                  onChange={(e) => updateSetting('awayKitColor', e.target.value)}
                  className="w-full px-3.5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 bg-white dark:bg-[#1E293B] focus:outline-none focus:ring-1 focus:ring-emerald-700 dark:focus:ring-emerald-500 focus:border-emerald-700 dark:focus:border-emerald-500"
                  placeholder="e.g. #FFFFFF"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 4: Supabase Integration */}
          <div className="m3-card bg-white p-6 flex flex-col gap-5 border border-slate-150 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 uppercase tracking-wide m-0">
                <Database size={16} className="text-emerald-700 dark:text-emerald-500 animate-pulse" />
                League Database Cloud Sync
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium leading-relaxed">
                Connect your Sunday League squad, match fixture schedule, laundry rotas, and finance balances to the central Supabase database run by the Gaffer to sync data across all devices.
              </p>
            </div>

            <div className="flex flex-col gap-5 mt-1">
              {/* Central Database Configuration Info */}
              {(() => {
                const creds = getSupabaseCredentials();
                return (
                  <>
                    <div className={`p-4 rounded-2xl border flex flex-col gap-1.5 ${
                      creds.hasCredentials
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300'
                        : 'bg-amber-50/40 dark:bg-amber-950/10 border-amber-100 dark:border-amber-900/30 text-amber-800 dark:text-amber-300'
                    }`}>
                      <div className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${creds.hasCredentials ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`} />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          {creds.hasCredentials ? 'Central Database Active' : 'No Database Configured'}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed m-0 font-medium text-slate-600 dark:text-slate-400">
                        {creds.hasCredentials 
                          ? `The application is successfully linked to the central database at: ${creds.url.replace(/^https?:\/\//, '').split('.')[0]}.supabase.co. You do not need to manually enter any credentials!`
                          : 'The league host has not configured the database credentials in the environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) yet. Please set these to enable shared cloud sync.'}
                      </p>
                    </div>

                    {/* Test Connection and AutoSync */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 py-1 border-y border-slate-150 dark:border-slate-800/80">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handleTestSupabaseConnection}
                          disabled={connectionStatus.loading}
                          className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-750 flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                        >
                          {connectionStatus.loading ? (
                            <RefreshCw size={13} className="animate-spin" />
                          ) : (
                            <CloudLightning size={13} className="text-amber-500" />
                          )}
                          Test Connection
                        </button>
                      </div>

                      {/* AutoSync toggle */}
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isAutoSync}
                          onChange={(e) => {
                            setIsAutoSync(e.target.checked);
                            localStorage.setItem('gaffer_supabase_autosync', e.target.checked ? 'true' : 'false');
                            setSaveStatus(`Auto-Sync ${e.target.checked ? 'enabled' : 'disabled'}!`);
                            setTimeout(() => setSaveStatus(null), 3000);
                          }}
                          className="rounded text-emerald-850 focus:ring-emerald-700 dark:bg-slate-800 dark:border-slate-750"
                        />
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                          Auto-Sync Changes
                        </span>
                      </label>
                    </div>

                    {/* Connection Status Response */}
                    {connectionStatus.checked && (
                      <div className={`p-3.5 rounded-xl border text-xs font-medium leading-relaxed ${
                        connectionStatus.success 
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/40' 
                          : 'bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800/40'
                      }`}>
                        <span className="font-extrabold uppercase block tracking-wider mb-0.5 text-[10px]">
                          {connectionStatus.success ? '✓ Connection Valid' : '✗ Connection Failed'}
                        </span>
                        {connectionStatus.message}
                      </div>
                    )}

                    {/* Sync Actions Card */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-150 dark:border-slate-800/80 p-4 rounded-2xl flex flex-col gap-3.5">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                        Cloud Data Synchronization
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Push Local to Cloud */}
                        <button
                          type="button"
                          onClick={handlePushToSupabase}
                          disabled={syncStatus.loading || !creds.hasCredentials}
                          className={`py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all border ${
                            syncStatus.loading || !creds.hasCredentials
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 border-transparent cursor-not-allowed'
                              : 'bg-emerald-800 hover:bg-emerald-900 text-white border-transparent shadow-xs active:scale-95 cursor-pointer'
                          }`}
                        >
                          <UploadCloud size={14} />
                          Push to Cloud
                        </button>

                        {/* Pull Cloud to Local */}
                        <button
                          type="button"
                          onClick={handlePullFromSupabase}
                          disabled={syncStatus.loading || !creds.hasCredentials}
                          className={`py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all border ${
                            syncStatus.loading || !creds.hasCredentials
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 border-transparent cursor-not-allowed'
                              : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-750 dark:text-slate-200 border-slate-200 dark:border-slate-750 shadow-xs active:scale-95 cursor-pointer'
                          }`}
                        >
                          <DownloadCloud size={14} />
                          Pull from Cloud
                        </button>
                      </div>

                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed m-0">
                        ⚠️ <strong>Push</strong> overwrites Supabase tables with your local device data. <br />
                        ⚠️ <strong>Pull</strong> replaces local device storage with Supabase table data.
                      </p>

                      {/* Sync status alerts */}
                      {syncStatus.message && (
                        <div className={`p-3 rounded-xl border text-xs font-medium leading-relaxed ${
                          syncStatus.success 
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/40' 
                            : 'bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800/40'
                        }`}>
                          {syncStatus.message}
                        </div>
                      )}
                    </div>

                    {/* SQL Schema Copy card for easy DB creation */}
                    <div className="border border-dashed border-slate-200 dark:border-slate-850 p-4 rounded-2xl bg-white dark:bg-slate-900">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                          Database Setup Instructions
                        </span>
                        <button
                          type="button"
                          onClick={handleCopySql}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider cursor-pointer active:scale-95 transition-all"
                        >
                          {sqlCopied ? (
                            <>
                              <Check size={11} className="text-emerald-600" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy size={11} />
                              Copy SQL
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed m-0 font-semibold">
                        Before syncing, open your <strong>Supabase SQL Editor</strong> and run the Gaffer database schema table queries to prepare the Postgres database. Click <strong>Copy SQL</strong> above to copy the statements.
                      </p>
                      <div className="mt-2.5 p-2.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-[10px] text-amber-800 dark:text-amber-400 font-semibold leading-relaxed">
                        💡 <strong>Row-Level Security (RLS) Note:</strong> If you have RLS enabled on your tables, make sure you execute the <code>CREATE POLICY</code> statements included at the bottom of the SQL code. This grants the public <code>anon</code> role full read & write access to sync data, resolving connection or permission errors.
                      </div>
                    </div>
                  </>
                );
              })()}

            </div>
          </div>


        </div>

        {/* Right Column (Info panel & Danger Zone) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Gaffer Coach Console (Teal sidebar-like panel) */}
          <div className="rounded-3xl bg-emerald-50/50 border border-emerald-900/10 p-6 flex flex-col gap-5">
            <div>
              <h3 className="text-base font-bold text-slate-800 m-0">
                Gaffer Coach Console
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed font-medium">
                Customize your club profile and standard matchday variables. Changes are persistent and automatically sync across the tactics board, squad sheet, laundry schedule, and finance manager.
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-3 border-t border-emerald-900/5 text-xs font-semibold">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 uppercase tracking-wider">Squad Status</span>
                <span className="text-emerald-600 font-bold uppercase tracking-wider">
                  {settings.squadStatus}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 uppercase tracking-wider">App Version</span>
                <span className="text-slate-700 font-mono">
                  {settings.appVersion}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 uppercase tracking-wider">Est. Year</span>
                <span className="text-slate-700 font-mono">
                  {settings.estYear}
                </span>
              </div>
            </div>
          </div>

          {/* Season Management Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 flex flex-col gap-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wide">
              <Calendar size={16} className="text-emerald-800" />
              Season Management
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Start a new season or end the current one. Starting a new season automatically shuffles and randomises the kit laundry rota order.
            </p>

            <div className="flex items-center gap-2 pt-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status:</span>
              {isSeasonActive ? (
                <span className="text-[10px] px-2 py-0.5 rounded-md font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/50 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active Season
                </span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 rounded-md font-extrabold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                  Season Ended
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 mt-1">
              <button
                type="button"
                onClick={handleStartNewSeason}
                className={`py-2 px-1.5 rounded-xl text-[10px] md:text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all border cursor-pointer ${
                  isSeasonActive
                    ? 'bg-slate-50 text-slate-400 border-slate-150 cursor-not-allowed opacity-50'
                    : 'bg-emerald-850 hover:bg-emerald-900 text-white border-transparent font-bold shadow-xs active:scale-95'
                }`}
                disabled={isSeasonActive}
              >
                <Play size={13} />
                Start Season
              </button>
              <button
                type="button"
                onClick={handleEndSeason}
                className={`py-2 px-1.5 rounded-xl text-[10px] md:text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all border cursor-pointer ${
                  !isSeasonActive
                    ? 'bg-slate-50 text-slate-400 border-slate-150 cursor-not-allowed opacity-50'
                    : 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200 font-bold shadow-xs active:scale-95'
                }`}
                disabled={!isSeasonActive}
              >
                <Square size={12} />
                End Season
              </button>
            </div>
          </div>

          {/* Danger Zone Card */}
          <div className="rounded-3xl border border-red-200 bg-white p-6 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-red-700 flex items-center gap-2 uppercase tracking-wide">
              <ShieldAlert size={16} className="text-red-600" />
              Danger Zone
            </h3>
            
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Preparing for a new season or starting with brand-new squads? This will delete all local and connected Supabase squads, players, fixtures, notifications, and laundry rotas.
            </p>

            {showConfirmReset ? (
              <div className="flex flex-col gap-2 mt-2 p-3 bg-red-50 rounded-xl border border-red-100">
                <span className="text-[11px] text-red-800 font-bold">Are you absolutely sure? This cannot be undone.</span>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={handleResetData}
                    className="py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-[10px] uppercase tracking-wider"
                  >
                    Yes, Reset All
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConfirmReset(false)}
                    className="py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[10px] uppercase tracking-wider"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowConfirmReset(true)}
                className="w-full py-3 bg-white hover:bg-red-50 text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 rounded-2xl text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-xs"
              >
                <Trash2 size={13} />
                Clear All Squads &amp; Sync
              </button>
            )}
          </div>

        </div>

        {/* Floating status and bottom buttons */}
        <div className="lg:col-span-12 flex flex-col sm:flex-row items-center gap-4 mt-2">
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-md"
          >
            <Save size={15} />
            Save All Settings
          </button>

          {saveStatus && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1.5 text-xs text-emerald-800 font-bold bg-emerald-50 border border-emerald-100 px-3.5 py-2 rounded-xl"
            >
              <CheckCircle2 size={14} className="text-emerald-700" />
              {saveStatus}
            </motion.div>
          )}
        </div>

      </form>
    </motion.div>
  );
}

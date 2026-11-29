import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Banknote, Shirt, BarChart3, Calendar, Settings as SettingsIcon } from 'lucide-react';
import { getSettings } from '../data/seed';

export default function Sidebar() {
  const [settings, setSettings] = useState(() => getSettings());

  useEffect(() => {
    const handleUpdate = () => {
      setSettings(getSettings());
    };
    window.addEventListener('gaffer_settings_updated', handleUpdate);
    return () => {
      window.removeEventListener('gaffer_settings_updated', handleUpdate);
    };
  }, []);

  const links = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/fees', label: 'Fees', icon: Banknote },
    { to: '/laundry', label: 'Laundry', icon: Shirt },
    { to: '/stats', label: 'Stats', icon: BarChart3 },
    { to: '/fixtures', label: 'Fixtures', icon: Calendar },
    { to: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <aside 
      id="sidebar"
      className="hidden md:flex flex-col fixed top-0 left-0 h-screen w-[220px] bg-[var(--jersey)] text-[var(--chalk)] border-r border-amber-900/10 z-30 justify-between p-4"
    >
      {/* Brand Header with Diagonal Pitch Lines */}
      <div className="flex flex-col gap-6">
        <div className="relative rounded-2xl overflow-hidden p-4 bg-gradient-to-br from-[#1E293B] to-[#0F172A] border border-white/5">
          {/* Subtle diagonal pitch line overlay */}
          <div className="absolute inset-0 chalk-pitch-texture opacity-20 pointer-events-none" />
          <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-wider text-white m-0 leading-none font-bebas truncate">{settings.clubName}</h1>
            <p className="text-xs text-emerald-400 font-medium tracking-wide mt-1 uppercase">MANAGER: {settings.gafferName}</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                id={`sidebar-link-${link.label.toLowerCase()}`}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-emerald-800/40 text-emerald-300 border-l-4 border-emerald-500 shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                  }`
                }
              >
                <Icon size={18} className="shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-800 pt-4 pb-2 text-center flex flex-col gap-0.5">
        <span className="font-bebas text-lg tracking-wider text-slate-400 truncate">{settings.clubName}</span>
        <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">EST. {settings.estYear} · {settings.appVersion}</span>
      </div>
    </aside>
  );
}

import { NavLink } from 'react-router-dom';
import { Home, Banknote, Shirt, BarChart3, Calendar, Settings } from 'lucide-react';

export default function BottomNav() {
  const links = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/fees', label: 'Fees', icon: Banknote },
    { to: '/laundry', label: 'Laundry', icon: Shirt },
    { to: '/stats', label: 'Stats', icon: BarChart3 },
    { to: '/fixtures', label: 'Fixtures', icon: Calendar },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav 
      id="bottom-nav"
      className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[var(--jersey)] border-t border-slate-800 z-30 flex items-center justify-around px-2 shadow-[0_-4px_16px_rgba(0,0,0,0.15)]"
    >
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            id={`bottom-link-${link.label.toLowerCase()}`}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-all duration-200 relative ${
                isActive
                  ? 'text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {/* Tonal pill indicator behind active icon */}
                <div className="relative flex items-center justify-center w-12 h-8 rounded-full">
                  <div 
                    className={`absolute inset-0 rounded-full transition-all duration-200 -z-10 ${
                      isActive ? 'bg-emerald-500/20 scale-100 opacity-100' : 'scale-50 opacity-0'
                    }`} 
                  />
                  <Icon size={20} className="relative z-10" />
                </div>
                <span className="text-[10px] font-medium tracking-wide font-sans mt-0.5">{link.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

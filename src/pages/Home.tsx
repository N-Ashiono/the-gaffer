import { useState, useEffect } from 'react';
import { getPlayers, getFixtures, getLaundry, getSettings, Player, Fixture } from '../data/seed';
import { Calendar, Trophy, Banknote, Shirt, ArrowRight, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [laundryIdx, setLaundryIdx] = useState<number>(0);
  const [settings, setSettings] = useState(() => getSettings());

  useEffect(() => {
    setPlayers(getPlayers());
    setFixtures(getFixtures());
    setLaundryIdx(getLaundry().currentIdx);

    const handleUpdate = () => {
      setSettings(getSettings());
      // Reload other local storage dependent things too if changed
      setPlayers(getPlayers());
      setFixtures(getFixtures());
      setLaundryIdx(getLaundry().currentIdx);
    };
    window.addEventListener('gaffer_settings_updated', handleUpdate);
    return () => {
      window.removeEventListener('gaffer_settings_updated', handleUpdate);
    };
  }, []);

  // 1. Matchday Countdown (Earliest fixture with date >= 2026-06-25 and no result)
  const todayStr = '2026-06-25'; // Simulated local date based on system clock
  const today = new Date(todayStr);

  const upcomingFixtures = fixtures
    .filter(f => !f.result && new Date(f.date) >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const nextFixture = upcomingFixtures[0];
  let daysUntil = null;
  if (nextFixture) {
    const fixtureDate = new Date(nextFixture.date);
    const diffTime = fixtureDate.getTime() - today.getTime();
    daysUntil = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // 2. Top Scorer Card
  const topScorer = players.length > 0 
    ? [...players].sort((a, b) => b.goals - a.goals)[0] 
    : null;

  // 3. Fees Snapshot
  const debtPlayers = players.filter(p => p.feesBalance < 0);
  const creditPlayers = players.filter(p => p.feesBalance >= 0);

  // 4. Laundry Reminder
  const currentLaundryPlayer = players[laundryIdx] || players[0];

  // 5. Recent Result (Latest played fixture, date < 2026-06-25 or having a result)
  const playedFixtures = fixtures
    .filter(f => f.result)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const recentResult = playedFixtures[0];

  return (
    <div className="fade-in flex flex-col gap-6">
      
      {/* Grassroots Pitch-themed Hero Banner with Material Design 3 Styling */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E3A1E] to-[var(--grass)] text-white shadow-lg p-6 md:p-8">
        <div className="absolute inset-0 chalk-pitch-texture opacity-10 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="bg-amber-400 text-amber-950 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full tracking-wider">
                GAFFER CENTRAL
              </span>
              <span className="text-emerald-300 text-xs font-semibold">
                Matchday Hub
              </span>
            </div>
            <h2 className="text-4xl font-extrabold tracking-wider leading-none m-0 font-bebas text-white uppercase">
              {settings.clubName}
            </h2>
            <p className="text-sm text-emerald-200 mt-1 font-medium tracking-wide">
              Est. {settings.estYear} · Park Road Rec · Sunday League Division 3
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-xs border border-white/10 rounded-2xl px-4 py-3 text-right shrink-0">
            <span className="block text-[10px] uppercase font-bold text-emerald-300 tracking-wider">
              NEXT MATCH VENUE
            </span>
            <span className="block text-sm font-bold text-white mt-0.5 font-sans">
              {nextFixture ? nextFixture.venue : 'TBD'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Matchday Countdown Card */}
        <div className="m3-card p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">NEXT FIXTURE</span>
              <div className="p-2 bg-[var(--m3-primary-container)] text-[var(--m3-on-primary-container)] rounded-xl">
                <Calendar size={18} />
              </div>
            </div>

            {nextFixture ? (
              <div className="flex flex-col">
                <span className="text-4xl font-extrabold text-[var(--jersey)] font-bebas leading-none">
                  {daysUntil === 0 ? 'MATCHDAY TODAY!' : daysUntil === 1 ? '1 DAY TO GO' : `${daysUntil} DAYS TO GO`}
                </span>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  vs <strong className="text-slate-800 font-bold">{nextFixture.opponent}</strong> ({nextFixture.homeOrAway})
                </p>
                <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-bold w-fit">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />
                  {nextFixture.date} @ {nextFixture.homeOrAway === 'Home' ? 'Pitch 2' : 'Away'}
                </div>
              </div>
            ) : (
              <p className="text-sm font-medium text-slate-500 italic">No upcoming matches scheduled.</p>
            )}
          </div>

          <Link 
            to="/fixtures" 
            id="countdown-card-link"
            className="flex items-center gap-1 text-xs font-bold text-[var(--grass)] hover:text-emerald-800 transition-colors mt-2"
          >
            <span>View full fixtures</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Top Scorer Card */}
        <div className="m3-card p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">GOLDEN BOOT RACE</span>
              <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
                <Trophy size={18} />
              </div>
            </div>

            {topScorer ? (
              <div className="flex flex-col">
                <span className="text-4xl font-extrabold text-[var(--jersey)] font-bebas leading-none uppercase">
                  {topScorer.name}
                </span>
                <span className="text-sm font-semibold text-amber-600 mt-1">
                  {topScorer.goals} goals in {topScorer.appearances} appearances
                </span>
                
                {/* Micro visual progress bar */}
                <div className="w-full bg-slate-200 h-2 rounded-full mt-4 overflow-hidden">
                  <div 
                    className="bg-amber-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, (topScorer.goals / 15) * 100)}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm font-medium text-slate-500 italic">No stats logged yet.</p>
            )}
          </div>

          <Link 
            to="/stats" 
            id="top-scorer-card-link"
            className="flex items-center gap-1 text-xs font-bold text-[var(--grass)] hover:text-emerald-800 transition-colors mt-2"
          >
            <span>Player leaderboard</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Fees Snapshot Card */}
        <div className="m3-card p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">FEES STATUS</span>
              <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl">
                <Banknote size={18} />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center bg-red-50 hover:bg-red-100/60 p-2.5 rounded-xl transition-colors border border-red-100">
                <span className="text-xs font-semibold text-red-800">In Debt 🔴</span>
                <span className="text-sm font-bold text-red-700">{debtPlayers.length} players</span>
              </div>
              
              <div className="flex justify-between items-center bg-emerald-50 hover:bg-emerald-100/60 p-2.5 rounded-xl transition-colors border border-emerald-100">
                <span className="text-xs font-semibold text-emerald-800">In Credit 🟢</span>
                <span className="text-sm font-bold text-emerald-700">{creditPlayers.length} players</span>
              </div>
            </div>
          </div>

          <Link 
            to="/fees" 
            id="fees-snapshot-link"
            className="flex items-center gap-1 text-xs font-bold text-[var(--grass)] hover:text-emerald-800 transition-colors mt-2"
          >
            <span>Settle outstanding balances</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Laundry Rota Reminder */}
        <div className="m3-card p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">KIT LAUNDRY DUTY</span>
              <div className="p-2 bg-sky-50 text-sky-800 rounded-xl">
                <Shirt size={18} />
              </div>
            </div>

            {currentLaundryPlayer ? (
              <div className="flex flex-col">
                <span className="text-3xl font-extrabold text-[var(--jersey)] font-bebas uppercase leading-tight">
                  {currentLaundryPlayer.name}
                </span>
                <p className="text-xs text-sky-800 bg-sky-100 border border-sky-200 font-bold px-2.5 py-1 rounded-lg w-fit mt-2">
                  🧺 No excuses. Hand back clean kits!
                </p>
              </div>
            ) : (
              <p className="text-sm font-medium text-slate-500 italic">No players available.</p>
            )}
          </div>

          <Link 
            to="/laundry" 
            id="laundry-reminder-link"
            className="flex items-center gap-1 text-xs font-bold text-[var(--grass)] hover:text-emerald-800 transition-colors mt-2"
          >
            <span>Go to laundry rota</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Recent Result Card */}
        <div className="m3-card p-6 flex flex-col justify-between gap-4 md:col-span-2">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">RECENT RESULT</span>
              <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl">
                <Shield size={18} />
              </div>
            </div>

            {recentResult ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">RESULT</span>
                    <span className="text-4xl font-extrabold text-[var(--jersey)] font-bebas leading-none mt-0.5">
                      {settings.clubName} {recentResult.result} {recentResult.opponent}
                    </span>
                  </div>
                </div>
                
                <div className="text-xs font-medium text-slate-600 mt-2 bg-[var(--m3-surface-variant)] p-3 rounded-xl border border-[var(--mud)]/5">
                  <strong className="text-slate-800 block mb-1">Notes:</strong>
                  {recentResult.notes || "No notes saved."}
                </div>

                {recentResult.scorers && recentResult.scorers.length > 0 && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500">Goals:</span>
                    <div className="flex flex-wrap gap-1">
                      {recentResult.scorers.map((scorer, i) => (
                        <span key={i} className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                          ⚽ {scorer}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm font-medium text-slate-500 italic">No matches played yet.</p>
            )}
          </div>

          {recentResult && (
            <Link 
              to={`/fixtures/${recentResult.id}`} 
              id="recent-result-link"
              className="flex items-center gap-1 text-xs font-bold text-[var(--grass)] hover:text-emerald-800 transition-colors mt-2"
            >
              <span>View matchday center & lineup</span>
              <ArrowRight size={14} />
            </Link>
          )}
        </div>

      </div>

    </div>
  );
}

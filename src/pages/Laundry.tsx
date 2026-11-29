import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPlayers, getLaundry, saveLaundry, savePlayers, Player, LaundryState } from '../data/seed';
import { Shirt, CheckCircle, ArrowRight, SkipForward, Clock, History, Settings } from 'lucide-react';

export default function Laundry() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [laundry, setLaundry] = useState<LaundryState>({ currentIdx: 0, history: [] });
  const [isSeasonActive, setIsSeasonActive] = useState(() => {
    return localStorage.getItem('gaffer_season_active') !== 'false';
  });

  useEffect(() => {
    const reloadData = () => {
      setPlayers(getPlayers());
      setLaundry(getLaundry());
      setIsSeasonActive(localStorage.getItem('gaffer_season_active') !== 'false');
    };
    
    reloadData();

    window.addEventListener('gaffer_season_state_changed', reloadData);
    window.addEventListener('gaffer_settings_updated', reloadData);
    
    return () => {
      window.removeEventListener('gaffer_season_state_changed', reloadData);
      window.removeEventListener('gaffer_settings_updated', reloadData);
    };
  }, []);

  if (players.length === 0) {
    return <div className="text-center p-6 italic text-slate-500">Loading squad...</div>;
  }

  const currentIdx = laundry.currentIdx % players.length;
  const currentPlayer = players[currentIdx];

  // Advance rota
  const handleMarkAsDone = () => {
    if (!isSeasonActive) return;
    const prevPlayer = players[currentIdx];
    
    // Create new history (keep last 3)
    const newHistory = [prevPlayer.name, ...laundry.history].slice(0, 3);
    const nextIdx = (currentIdx + 1) % players.length;

    const newLaundryState = {
      currentIdx: nextIdx,
      history: newHistory
    };

    setLaundry(newLaundryState);
    saveLaundry(newLaundryState);
  };

  // Pick a specific player to do laundry now, and move skipped players to next slots
  const handlePickPlayer = (targetIdx: number) => {
    if (!isSeasonActive) return;
    if (targetIdx === currentIdx) return;

    const N = players.length;
    if (N <= 1) return;

    // Get all players in rotation order starting from currentIdx
    const rotated: Player[] = [];
    for (let i = 0; i < N; i++) {
      rotated.push(players[(currentIdx + i) % N]);
    }

    // Find the position of target player in this rotated array
    const k = (targetIdx - currentIdx + N) % N;
    const targetPlayer = rotated[k];
    const skippedPlayers = rotated.slice(0, k);
    const remainingPlayers = rotated.slice(k + 1);

    // Construct the new rotated order: target first, then skipped, then remaining
    const newRotated = [targetPlayer, ...skippedPlayers, ...remainingPlayers];

    // Map this new order back into the main players array starting from currentIdx
    const updatedPlayers = [...players];
    for (let i = 0; i < N; i++) {
      updatedPlayers[(currentIdx + i) % N] = newRotated[i];
    }

    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);

    // Maintain currentIdx so the newly chosen player is at the active position
    const newLaundryState = {
      ...laundry,
      currentIdx: currentIdx
    };
    setLaundry(newLaundryState);
    saveLaundry(newLaundryState);
  };

  // Skip person - moves them to the next slot (swaps them with the next player in queue)
  const handleSkipPlayer = () => {
    if (!isSeasonActive) return;
    if (players.length <= 1) return;
    const nextIdx = (currentIdx + 1) % players.length;
    handlePickPlayer(nextIdx);
  };

  return (
    <div className="fade-in flex flex-col gap-6 max-w-3xl mx-auto pb-12">
      
      {/* Title Header */}
      <div>
        <h2 className="text-4xl font-extrabold tracking-wider text-[var(--jersey)] leading-none font-bebas m-0">
          KIT LAUNDRY ROTA
        </h2>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">
          SUNDAY LEAGUE LAW: WHOEVER LOSES IT WISHES THEY HAD WASHED IT
        </p>
      </div>

      {/* Hero Banner: Current Turn */}
      <div className="relative overflow-hidden rounded-3xl bg-[#1A1A2E] text-white border border-slate-800 shadow-lg p-6 md:p-8">
        <div className="absolute inset-0 chalk-pitch-texture opacity-10 pointer-events-none" />
        
        {isSeasonActive ? (
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center animate-pulse">
                <Shirt size={36} strokeWidth={1.5} />
              </div>
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">CURRENT DUTY</span>
                <h3 className="text-4xl font-extrabold font-bebas tracking-wider text-white uppercase leading-none mt-1">
                  {currentPlayer?.name}
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-1">
                  "It's {currentPlayer?.name}'s turn. No excuses."
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <button
                id="btn-skip-laundry"
                onClick={handleSkipPlayer}
                className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center gap-1.5 transition-colors border border-slate-700 cursor-pointer active:scale-95 shadow-sm"
              >
                <SkipForward size={14} /> Skip (Move to Next)
              </button>
              <button
                id="btn-done-laundry"
                onClick={handleMarkAsDone}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-[var(--grass)] hover:bg-emerald-800 text-white flex items-center justify-center gap-1.5 transition-colors shadow-md animate-pulse"
              >
                <CheckCircle size={14} /> Cleaned &amp; Next Rota <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-800/60 text-slate-400 flex items-center justify-center">
                <Shirt size={36} strokeWidth={1.5} className="opacity-40" />
              </div>
              <div>
                <span className="text-xs font-bold text-rose-400 uppercase tracking-wider block">SEASON ENDED</span>
                <h3 className="text-4xl font-extrabold font-bebas tracking-wider text-slate-300 uppercase leading-none mt-1">
                  No Active Season Rota
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-1">
                  Start a new season in settings to automatically randomise the kit laundry rota.
                </p>
              </div>
            </div>

            <div className="shrink-0 w-full md:w-auto">
              <Link
                to="/settings"
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-emerald-850 hover:bg-emerald-900 text-white flex items-center justify-center gap-1.5 transition-colors shadow-md cursor-pointer active:scale-95 border border-emerald-800/50"
              >
                <Settings size={14} /> Go to App Settings
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Two Column details: Rota queue & history */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Rota ordered list */}
        <div className="md:col-span-2 flex flex-col gap-3">
          <h4 className="text-base font-bold font-bebas text-[var(--jersey)] tracking-wider border-b border-slate-200 pb-1 flex items-center gap-1.5">
            <Clock size={16} /> LAUNDRY QUEUE ORDER
          </h4>
          
          <div className="flex flex-col gap-2">
            {(() => {
              const rotatedPlayers = [];
              for (let i = 0; i < players.length; i++) {
                const originalIndex = (currentIdx + i) % players.length;
                rotatedPlayers.push({
                  player: players[originalIndex],
                  originalIndex
                });
              }

              return rotatedPlayers.map(({ player, originalIndex }, index) => {
                const isCurrent = index === 0;
                let statusLabel = 'Upcoming';
                let statusClass = 'text-slate-500 bg-slate-100';
                if (isCurrent) {
                  statusLabel = 'ACTIVE TURN';
                  statusClass = 'text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-500/30 font-bold';
                }

                return (
                  <div 
                    key={player.id}
                    className={`p-3 rounded-xl flex justify-between items-center transition-all ${
                      isCurrent 
                        ? 'bg-amber-50/70 dark:bg-amber-950/30 border-2 border-amber-500 dark:border-amber-500 shadow-sm' 
                        : 'bg-white border border-[var(--mud)]/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-bold w-5 ${isCurrent ? 'text-amber-700 dark:text-amber-400 font-extrabold' : 'text-slate-400'}`}>
                        {index + 1}.
                      </span>
                      <span className={`text-sm ${isCurrent ? 'text-amber-950 dark:text-amber-200 font-extrabold' : 'text-slate-700 font-semibold'}`}>
                        {player.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {!isCurrent && isSeasonActive && (
                        <button
                          type="button"
                          onClick={() => handlePickPlayer(originalIndex)}
                          className="text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-lg uppercase tracking-wider transition-all cursor-pointer active:scale-95 hover:shadow-xs"
                        >
                          Pick for Duty
                        </button>
                      )}
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-medium tracking-wide uppercase ${statusClass}`}>
                        {statusLabel}
                      </span>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>

        {/* History of last 3 washes */}
        <div className="flex flex-col gap-3">
          <h4 className="text-base font-bold font-bebas text-[var(--jersey)] tracking-wider border-b border-slate-200 pb-1 flex items-center gap-1.5">
            <History size={16} /> RECENT WASH HEROES
          </h4>

          {laundry.history.length === 0 ? (
            <p className="text-xs text-slate-500 italic p-3 bg-white rounded-xl border border-slate-100">
              No recent logs recorded. Click "Cleaned" to start history logs!
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {laundry.history.map((name, i) => (
                <div 
                  key={i} 
                  className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                    🏆
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800">{name}</span>
                    <span className="text-[10px] text-emerald-700 font-medium">Duty fully completed</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Rota disclaimer rule card */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 mt-2 text-xs text-amber-900 leading-relaxed">
            <h5 className="font-bold uppercase tracking-wider mb-1">📢 CLUB LAUNDRY RULES:</h5>
            <ol className="list-decimal list-inside flex flex-col gap-1">
              <li>Wash must include matching shorts and socks.</li>
              <li>Must be smelling fresh for Sunday morning kick-off.</li>
              <li>Fines apply if mud is still visible!</li>
            </ol>
          </div>
        </div>

      </div>

    </div>
  );
}

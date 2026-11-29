import { useState, useEffect } from 'react';
import { getPlayers, savePlayers, Player } from '../data/seed';
import { Trophy, ChevronUp, ChevronDown, Award, Sparkles, Plus, Minus, Edit, Users } from 'lucide-react';
import Modal from '../components/Modal';

type SortKey = 'name' | 'appearances' | 'goals' | 'assists' | 'g_a' | 'yellowCards' | 'redCards';

export default function Stats() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>('goals');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  // Edit states
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editApps, setEditApps] = useState<number>(0);
  const [editGoals, setEditGoals] = useState<number>(0);
  const [editAssists, setEditAssists] = useState<number>(0);
  const [editYellowCards, setEditYellowCards] = useState<number>(0);
  const [editRedCards, setEditRedCards] = useState<number>(0);

  // Bulk update states
  const [isBulkModalOpen, setIsBulkModalOpen] = useState<boolean>(false);
  const [bulkStats, setBulkStats] = useState<{
    [playerId: string]: {
      appearances: number;
      goals: number;
      assists: number;
      yellowCards: number;
      redCards: number;
    }
  }>({});

  useEffect(() => {
    const loaded = getPlayers();
    setPlayers(loaded);
    // Select top scorer as default selected player for immediate fidelity
    if (loaded.length > 0) {
      const top = [...loaded].sort((a, b) => b.goals - a.goals)[0];
      setSelectedPlayer(top);
    }
  }, []);

  // Compute Top Stats Leaders
  const topScorer = players.length > 0 ? [...players].sort((a, b) => b.goals - a.goals)[0] : null;
  const mostAssists = players.length > 0 ? [...players].sort((a, b) => b.assists - a.assists)[0] : null;
  const mostApps = players.length > 0 ? [...players].sort((a, b) => b.appearances - a.appearances)[0] : null;

  // Sorting handler
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false); // default to descending for numbers
    }
  };

  const handleSaveStats = () => {
    if (!selectedPlayer) return;
    
    const updatedPlayers = players.map(p => {
      if (p.id === selectedPlayer.id) {
        const updated = {
          ...p,
          appearances: editApps,
          goals: editGoals,
          assists: editAssists,
          yellowCards: editYellowCards,
          redCards: editRedCards
        };
        setSelectedPlayer(updated);
        return updated;
      }
      return p;
    });

    savePlayers(updatedPlayers);
    setPlayers(updatedPlayers);
    setIsEditModalOpen(false);

    // Notify other components/views (e.g., Home page) that players/stats were updated
    window.dispatchEvent(new Event('gaffer_settings_updated'));
  };

  const openBulkModal = () => {
    const initial: typeof bulkStats = {};
    players.forEach(p => {
      initial[p.id] = {
        appearances: 0,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0
      };
    });
    setBulkStats(initial);
    setIsBulkModalOpen(true);
  };

  const handleUpdateBulkValue = (
    playerId: string,
    field: 'appearances' | 'goals' | 'assists' | 'yellowCards' | 'redCards',
    increment: number
  ) => {
    setBulkStats(prev => {
      const currentVal = prev[playerId]?.[field] ?? 0;
      const newVal = Math.max(0, currentVal + increment);
      return {
        ...prev,
        [playerId]: {
          ...prev[playerId],
          [field]: newVal
        }
      };
    });
  };

  const handleBulkAddAppToAll = () => {
    setBulkStats(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(playerId => {
        next[playerId] = {
          ...next[playerId],
          appearances: 1
        };
      });
      return next;
    });
  };

  const handleBulkClear = () => {
    setBulkStats(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(playerId => {
        next[playerId] = {
          appearances: 0,
          goals: 0,
          assists: 0,
          yellowCards: 0,
          redCards: 0
        };
      });
      return next;
    });
  };

  const handleSaveBulkStats = () => {
    const updatedPlayers = players.map(p => {
      const delta = bulkStats[p.id];
      if (delta) {
        return {
          ...p,
          appearances: p.appearances + delta.appearances,
          goals: p.goals + delta.goals,
          assists: p.assists + delta.assists,
          yellowCards: p.yellowCards + delta.yellowCards,
          redCards: p.redCards + delta.redCards
        };
      }
      return p;
    });

    savePlayers(updatedPlayers);
    setPlayers(updatedPlayers);
    setIsBulkModalOpen(false);

    if (selectedPlayer) {
      const updatedSelected = updatedPlayers.find(p => p.id === selectedPlayer.id);
      if (updatedSelected) {
        setSelectedPlayer(updatedSelected);
      }
    }

    // Notify other components/views (e.g., Home page) that players/stats were updated
    window.dispatchEvent(new Event('gaffer_settings_updated'));
  };

  // Sort players list
  const sortedPlayers = [...players].sort((a, b) => {
    let valA: any = a[sortKey as keyof Player] ?? 0;
    let valB: any = b[sortKey as keyof Player] ?? 0;

    // Special G+A column calculation
    if (sortKey === 'g_a') {
      valA = a.goals + a.assists;
      valB = b.goals + b.assists;
    }

    if (typeof valA === 'string') {
      return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }

    return sortAsc ? valA - valB : valB - valA;
  });

  const getSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortAsc ? <ChevronUp size={14} className="inline ml-1" /> : <ChevronDown size={14} className="inline ml-1" />;
  };

  return (
    <div className="fade-in flex flex-col gap-6 pb-12">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-4xl font-extrabold tracking-wider text-[var(--jersey)] leading-none font-bebas m-0">
            PLAYER SQUAD STATS
          </h2>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">
            SUNDAY LEAGUE BALLON D'OR LEADERBOARDS
          </p>
        </div>
        <button
          type="button"
          onClick={openBulkModal}
          className="flex items-center justify-center gap-2 bg-[var(--grass)] hover:bg-emerald-800 text-white font-extrabold text-xs uppercase tracking-wider px-5 py-3 rounded-2xl transition-all cursor-pointer shadow-md active:scale-95 border border-emerald-700/20"
        >
          <Users size={16} /> Bulk Add Match Stats
        </button>
      </div>

      {/* Top Leaders Row Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Top Scorer */}
        <div className="m3-card p-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-slate-900/40 border border-amber-200 dark:border-amber-900/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400 tracking-wider">TOP SCORER ⚽</span>
            <h4 className="text-xl font-bold font-bebas text-slate-800 dark:text-slate-100 tracking-wider mt-0.5">{topScorer?.name}</h4>
            <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold">{topScorer?.goals} Goals</span>
          </div>
          <div className="p-2.5 bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300 rounded-xl">
            <Trophy size={20} />
          </div>
        </div>

        {/* Most Assists */}
        <div className="m3-card p-4 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-slate-900/40 border border-emerald-200 dark:border-emerald-900/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 tracking-wider">MOST ASSISTS 🅰️</span>
            <h4 className="text-xl font-bold font-bebas text-slate-800 dark:text-slate-100 tracking-wider mt-0.5">{mostAssists?.name}</h4>
            <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold">{mostAssists?.assists} Assists</span>
          </div>
          <div className="p-2.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 rounded-xl">
            <Award size={20} />
          </div>
        </div>

        {/* Most Appearances */}
        <div className="m3-card p-4 bg-gradient-to-br from-sky-50 to-indigo-50 dark:from-sky-950/40 dark:to-slate-900/40 border border-sky-200 dark:border-sky-900/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-sky-700 dark:text-sky-400 tracking-wider">MOST APPEARANCES 🏃‍♂️</span>
            <h4 className="text-xl font-bold font-bebas text-slate-800 dark:text-slate-100 tracking-wider mt-0.5">{mostApps?.name}</h4>
            <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold">{mostApps?.appearances} Apps</span>
          </div>
          <div className="p-2.5 bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-300 rounded-xl">
            <Sparkles size={20} />
          </div>
        </div>

      </div>

      {/* Leaderboard Table Container */}
      <div className="m3-card bg-white p-4 md:p-6 overflow-hidden">
        <h3 className="text-lg font-bold text-[var(--jersey)] font-bebas mb-4 tracking-wider">
          SQUAD LEADERBOARD (Click header to sort)
        </h3>
        
        <div className="overflow-x-auto">
          <table id="stats-table" className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th 
                  onClick={() => handleSort('name')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-800 hover:bg-slate-50 rounded-tl-xl transition-colors select-none"
                >
                  Player {getSortIcon('name')}
                </th>
                <th 
                  onClick={() => handleSort('appearances')}
                  className="py-3 px-3 text-center cursor-pointer hover:text-slate-800 hover:bg-slate-50 transition-colors select-none"
                >
                  Apps {getSortIcon('appearances')}
                </th>
                <th 
                  onClick={() => handleSort('goals')}
                  className="py-3 px-3 text-center cursor-pointer hover:text-slate-800 hover:bg-slate-50 transition-colors select-none"
                >
                  Goals {getSortIcon('goals')}
                </th>
                <th 
                  onClick={() => handleSort('assists')}
                  className="py-3 px-3 text-center cursor-pointer hover:text-slate-800 hover:bg-slate-50 transition-colors select-none"
                >
                  Assists {getSortIcon('assists')}
                </th>
                <th 
                  onClick={() => handleSort('g_a')}
                  className="py-3 px-3 text-center cursor-pointer hover:text-slate-800 hover:bg-slate-50 transition-colors select-none"
                >
                  G+A {getSortIcon('g_a')}
                </th>
                <th 
                  onClick={() => handleSort('yellowCards')}
                  className="py-3 px-3 text-center cursor-pointer hover:text-slate-800 hover:bg-slate-50 transition-colors select-none"
                >
                  Yellow {getSortIcon('yellowCards')}
                </th>
                <th 
                  onClick={() => handleSort('redCards')}
                  className="py-3 px-3 text-center cursor-pointer hover:text-slate-800 hover:bg-slate-50 rounded-tr-xl transition-colors select-none"
                >
                  Red {getSortIcon('redCards')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedPlayers.map((player) => {
                const isSelected = selectedPlayer?.id === player.id;
                return (
                  <tr 
                    key={player.id}
                    id={`stats-row-${player.id}`}
                    onClick={() => setSelectedPlayer(player)}
                    className={`cursor-pointer transition-colors ${
                      isSelected 
                        ? 'bg-emerald-50/50 hover:bg-emerald-50' 
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3.5 px-3 font-semibold text-slate-800">
                      {player.name}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-600 font-mono">
                      {player.appearances}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-800 font-bold font-mono">
                      {player.goals}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-600 font-mono">
                      {player.assists}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-800 font-bold font-mono">
                      {player.goals + player.assists}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      {player.yellowCards > 0 ? (
                        <span className="inline-block w-4 h-5 bg-amber-400 rounded-sm text-[10px] font-bold text-amber-950 align-middle leading-5 text-center">
                          {player.yellowCards}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      {player.redCards > 0 ? (
                        <span className="inline-block w-4 h-5 bg-red-600 rounded-sm text-[10px] font-bold text-white align-middle leading-5 text-center">
                          {player.redCards}
                        </span>
                      ) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expanded Player Detail Card below */}
      {selectedPlayer && (
        <div 
          id="player-stats-card"
          className="m3-card p-6 md:p-8 bg-gradient-to-br from-[var(--m3-surface)] to-[var(--m3-surface-variant)] border border-[var(--mud)]/10"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-slate-200">
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full tracking-wider font-semibold">
                SQUAD CARD DETAIL
              </span>
              <h3 className="text-3xl font-extrabold font-bebas text-[var(--jersey)] tracking-wider mt-1.5 uppercase">
                {selectedPlayer.name}
              </h3>
            </div>
            
            {/* Quick badges */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs font-bold bg-slate-800 text-slate-200 px-3 py-1.5 rounded-xl uppercase">
                Apps: {selectedPlayer.appearances}
              </span>
              <span className="text-xs font-bold bg-[var(--grass)] text-white px-3 py-1.5 rounded-xl uppercase">
                Goals: {selectedPlayer.goals}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditApps(selectedPlayer.appearances);
                  setEditGoals(selectedPlayer.goals);
                  setEditAssists(selectedPlayer.assists);
                  setEditYellowCards(selectedPlayer.yellowCards);
                  setEditRedCards(selectedPlayer.redCards);
                  setIsEditModalOpen(true);
                }}
                className="flex items-center gap-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white px-3.5 py-1.5 rounded-xl uppercase transition-colors cursor-pointer shadow-xs active:scale-95"
              >
                <Edit size={13} /> Update Stats
              </button>
            </div>
          </div>

          {/* Visual CSS-only progress bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Goals Bar */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>GOALS</span>
                <span className="text-slate-800 font-bold">{selectedPlayer.goals} Goals</span>
              </div>
              <div className="w-full bg-slate-200/80 h-3 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-600 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, (selectedPlayer.goals / 15) * 100)}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-400">Target goal ratio: 1.0 goals per game (Scale: max 15 goals)</span>
            </div>

            {/* Assists Bar */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>ASSISTS</span>
                <span className="text-slate-800 font-bold">{selectedPlayer.assists} Assists</span>
              </div>
              <div className="w-full bg-slate-200/80 h-3 rounded-full overflow-hidden">
                <div 
                  className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, (selectedPlayer.assists / 12) * 100)}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-400">Playmaking threat index (Scale: max 12 assists)</span>
            </div>

            {/* Appearances Bar */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>APPEARANCES</span>
                <span className="text-slate-800 font-bold">{selectedPlayer.appearances} Games</span>
              </div>
              <div className="w-full bg-slate-200/80 h-3 rounded-full overflow-hidden">
                <div 
                  className="bg-sky-600 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, (selectedPlayer.appearances / 20) * 100)}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-400">Reliability coefficient (Scale: max 20 starts)</span>
            </div>

            {/* Discipline Summary card */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/50 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">DISCIPLINARY RECORD</span>
                <span className="text-xs text-slate-600 font-semibold mt-1 block">
                  {selectedPlayer.yellowCards === 0 && selectedPlayer.redCards === 0 
                    ? 'Perfect model professional! No cards.' 
                    : `${selectedPlayer.yellowCards} Yellows, ${selectedPlayer.redCards} Reds`}
                </span>
              </div>
              
              <div className="flex gap-2">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-6 h-8 bg-amber-400 rounded-xs text-[10px] font-bold flex items-center justify-center text-amber-950 shadow-xs">
                    {selectedPlayer.yellowCards}
                  </div>
                  <span className="text-[8px] font-bold text-slate-400">YELLOW</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-6 h-8 bg-red-600 rounded-xs text-[10px] font-bold flex items-center justify-center text-white shadow-xs">
                    {selectedPlayer.redCards}
                  </div>
                  <span className="text-[8px] font-bold text-slate-400">RED</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Stats Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Update Stats: ${selectedPlayer?.name}`}
      >
        <div className="flex flex-col gap-5 pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">
            Manually adjust the season stats for this player.
          </p>

          <div className="flex flex-col gap-4">
            {/* Appearances */}
            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="flex flex-col">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Appearances</span>
                <span className="text-[10px] text-slate-400 font-medium">Total matches played</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditApps(Math.max(0, editApps - 1))}
                  className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90"
                >
                  <Minus size={14} />
                </button>
                <input
                  type="number"
                  value={editApps}
                  onChange={(e) => setEditApps(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-16 text-center py-1 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-bold font-mono text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  min="0"
                />
                <button
                  type="button"
                  onClick={() => setEditApps(editApps + 1)}
                  className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Goals */}
            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="flex flex-col">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Goals ⚽</span>
                <span className="text-[10px] text-slate-400 font-medium">Goals scored this season</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditGoals(Math.max(0, editGoals - 1))}
                  className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90"
                >
                  <Minus size={14} />
                </button>
                <input
                  type="number"
                  value={editGoals}
                  onChange={(e) => setEditGoals(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-16 text-center py-1 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-bold font-mono text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  min="0"
                />
                <button
                  type="button"
                  onClick={() => setEditGoals(editGoals + 1)}
                  className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Assists */}
            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="flex flex-col">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Assists 🅰️</span>
                <span className="text-[10px] text-slate-400 font-medium">Goal assists recorded</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditAssists(Math.max(0, editAssists - 1))}
                  className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90"
                >
                  <Minus size={14} />
                </button>
                <input
                  type="number"
                  value={editAssists}
                  onChange={(e) => setEditAssists(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-16 text-center py-1 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-bold font-mono text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  min="0"
                />
                <button
                  type="button"
                  onClick={() => setEditAssists(editAssists + 1)}
                  className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Yellow Cards */}
            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="flex flex-col">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  Yellow Cards 
                  <span className="inline-block w-3 h-4 bg-amber-400 rounded-xs" />
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Disciplinary cautions</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditYellowCards(Math.max(0, editYellowCards - 1))}
                  className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90"
                >
                  <Minus size={14} />
                </button>
                <input
                  type="number"
                  value={editYellowCards}
                  onChange={(e) => setEditYellowCards(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-16 text-center py-1 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-bold font-mono text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  min="0"
                />
                <button
                  type="button"
                  onClick={() => setEditYellowCards(editYellowCards + 1)}
                  className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Red Cards */}
            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="flex flex-col">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  Red Cards
                  <span className="inline-block w-3 h-4 bg-red-600 rounded-xs" />
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Direct/indirect red cards</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditRedCards(Math.max(0, editRedCards - 1))}
                  className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90"
                >
                  <Minus size={14} />
                </button>
                <input
                  type="number"
                  value={editRedCards}
                  onChange={(e) => setEditRedCards(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-16 text-center py-1 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-bold font-mono text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  min="0"
                />
                <button
                  type="button"
                  onClick={() => setEditRedCards(editRedCards + 1)}
                  className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-2">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-500 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveStats}
              className="py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[var(--grass)] hover:bg-emerald-800 transition-colors cursor-pointer shadow-sm"
            >
              Save Stats
            </button>
          </div>
        </div>
      </Modal>

      {/* Bulk Stats Add Modal */}
      <Modal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        title="Bulk Add Match Stats"
        maxWidth="max-w-3xl"
      >
        <div className="flex flex-col gap-4 pt-1 max-h-[85vh] overflow-y-auto">

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <div className="flex flex-col">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Log Recent Match</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleBulkAddAppToAll}
                className="text-[10px] font-extrabold bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all cursor-pointer active:scale-95 shadow-2xs border border-slate-300/30 dark:border-slate-700/30"
              >
                +1 App to All
              </button>
              <button
                type="button"
                onClick={handleBulkClear}
                className="text-[10px] font-extrabold bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/80 text-red-600 dark:text-red-400 px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all cursor-pointer active:scale-95 border border-red-100/50 dark:border-red-900/30"
              >
                Clear All
              </button>
            </div>
          </div>

          {/* Table list */}
          <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl max-h-[550px] overflow-y-auto shadow-inner bg-white dark:bg-slate-950/20">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider sticky top-0 z-20">
                  <th className="py-3 px-4 bg-slate-100 dark:bg-slate-900">Player</th>
                  <th className="py-3 px-2 text-center bg-slate-100 dark:bg-slate-900">Apps</th>
                  <th className="py-3 px-2 text-center bg-slate-100 dark:bg-slate-900">Goals ⚽</th>
                  <th className="py-3 px-2 text-center bg-slate-100 dark:bg-slate-900">Assists 🅰️</th>
                  <th className="py-3 px-2 text-center bg-slate-100 dark:bg-slate-900">Yellow 🟨</th>
                  <th className="py-3 px-2 text-center bg-slate-100 dark:bg-slate-900">Red 🟥</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-xs">
                {players.map((player) => {
                  const stats = bulkStats[player.id] || { appearances: 0, goals: 0, assists: 0, yellowCards: 0, redCards: 0 };
                  const initials = player.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

                  return (
                    <tr key={player.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                      {/* Name/Avatar */}
                      <td className="py-3 px-4 flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[10px] font-extrabold text-slate-600 dark:text-slate-300">
                          {initials}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800 dark:text-slate-100">{player.name}</span>
                          <span className="text-[9px] text-slate-400 uppercase font-semibold">Current: G:{player.goals} A:{player.assists}</span>
                        </div>
                      </td>

                      {/* Appearances */}
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateBulkValue(player.id, 'appearances', -1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90 font-bold"
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-bold text-slate-800 dark:text-slate-100 font-mono text-xs">
                            {stats.appearances}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateBulkValue(player.id, 'appearances', 1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90 font-bold"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      {/* Goals */}
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateBulkValue(player.id, 'goals', -1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90 font-bold"
                          >
                            -
                          </button>
                          <span className={`w-6 text-center font-bold font-mono text-xs ${stats.goals > 0 ? 'text-emerald-600 dark:text-emerald-400 scale-110 font-extrabold' : 'text-slate-800 dark:text-slate-100'}`}>
                            {stats.goals}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateBulkValue(player.id, 'goals', 1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90 font-bold"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      {/* Assists */}
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateBulkValue(player.id, 'assists', -1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90 font-bold"
                          >
                            -
                          </button>
                          <span className={`w-6 text-center font-bold font-mono text-xs ${stats.assists > 0 ? 'text-blue-600 dark:text-blue-400 scale-110 font-extrabold' : 'text-slate-800 dark:text-slate-100'}`}>
                            {stats.assists}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateBulkValue(player.id, 'assists', 1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90 font-bold"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      {/* Yellow Cards */}
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateBulkValue(player.id, 'yellowCards', -1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90 font-bold"
                          >
                            -
                          </button>
                          <span className={`w-6 text-center font-bold font-mono text-xs ${stats.yellowCards > 0 ? 'text-amber-500 font-extrabold' : 'text-slate-800 dark:text-slate-100'}`}>
                            {stats.yellowCards}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateBulkValue(player.id, 'yellowCards', 1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90 font-bold"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      {/* Red Cards */}
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateBulkValue(player.id, 'redCards', -1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90 font-bold"
                          >
                            -
                          </button>
                          <span className={`w-6 text-center font-bold font-mono text-xs ${stats.redCards > 0 ? 'text-red-600 font-extrabold' : 'text-slate-800 dark:text-slate-100'}`}>
                            {stats.redCards}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateBulkValue(player.id, 'redCards', 1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-90 font-bold"
                          >
                            +
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3 mt-1.5">
            <button
              type="button"
              onClick={() => setIsBulkModalOpen(false)}
              className="py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-500 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveBulkStats}
              className="py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[var(--grass)] hover:bg-emerald-800 transition-colors cursor-pointer shadow-md active:scale-95"
            >
              Apply Additions
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
}

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getPlayers, savePlayers, getSettings, Player } from '../data/seed';
import { DollarSign, UserCheck, UserMinus, Plus, Minus, CheckCircle2, History, Camera, Users, Zap, CheckSquare, Square } from 'lucide-react';
import Modal from '../components/Modal';

export default function Fees() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [selectedBulkPlayers, setSelectedBulkPlayers] = useState<string[]>([]);
  const [bulkAmount, setBulkAmount] = useState<string>('5');
  const [bulkNote, setBulkNote] = useState<string>('');
  const [adjustment, setAdjustment] = useState<string>('5');
  const [note, setNote] = useState<string>('');
  const [settings, setSettings] = useState(() => getSettings());
  const [historyLog, setHistoryLog] = useState<{ playerName: string; change: number; reason: string; date: string }[]>(() => {
    // Keep transaction logs in local storage for a real dynamic experience
    const saved = localStorage.getItem('gaffer_fees_log');
    return saved ? JSON.parse(saved) : [
      { playerName: 'Jack Marsh', change: -10, reason: 'Missed training session', date: '2026-06-20' },
      { playerName: 'Danny Toole', change: 15, reason: 'Paid annual registration', date: '2026-06-18' },
      { playerName: 'Priya Osei', change: -5, reason: 'Yellow card fine', date: '2026-06-15' }
    ];
  });

  useEffect(() => {
    setPlayers(getPlayers());

    const handleUpdate = () => {
      setSettings(getSettings());
      setPlayers(getPlayers());
    };
    window.addEventListener('gaffer_settings_updated', handleUpdate);
    return () => {
      window.removeEventListener('gaffer_settings_updated', handleUpdate);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('gaffer_fees_log', JSON.stringify(historyLog));
  }, [historyLog]);

  const debtPlayers = players.filter(p => p.feesBalance < 0).sort((a, b) => a.feesBalance - b.feesBalance);
  const creditPlayers = players.filter(p => p.feesBalance >= 0).sort((a, b) => b.feesBalance - a.feesBalance);

  // Compute total summary
  const totalOwedToClub = Math.abs(players.reduce((sum, p) => p.feesBalance < 0 ? sum + p.feesBalance : sum, 0));
  const totalClubOwes = players.reduce((sum, p) => p.feesBalance > 0 ? sum + p.feesBalance : sum, 0);

  const handleOpenAdjustment = (player: Player) => {
    setSelectedPlayer(player);
    setAdjustment('5');
    setNote('');
    setIsModalOpen(true);
  };

  const applyAdjustment = (isPayment: boolean) => {
    if (!selectedPlayer) return;
    const amount = parseFloat(adjustment);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid positive number');
      return;
    }

    const change = isPayment ? amount : -amount;
    const updatedPlayers = players.map(p => {
      if (p.id === selectedPlayer.id) {
        return {
          ...p,
          feesBalance: p.feesBalance + change
        };
      }
      return p;
    });

    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);

    // Save transaction to log
    const logReason = note.trim() || (isPayment ? `Paid match fee` : `Club fine/charge`);
    const newLog = {
      playerName: selectedPlayer.name,
      change,
      reason: logReason,
      date: new Date().toISOString().split('T')[0]
    };
    setHistoryLog([newLog, ...historyLog]);

    setIsModalOpen(false);
    setSelectedPlayer(null);
  };

  const handleFastAdjustment = (val: number) => {
    setAdjustment(Math.abs(val).toString());
  };

  const applyBulkCharge = () => {
    if (selectedBulkPlayers.length === 0) {
      alert('Please select at least one player to charge.');
      return;
    }
    const amount = parseFloat(bulkAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid positive number for the amount.');
      return;
    }

    const updatedPlayers = players.map(p => {
      if (selectedBulkPlayers.includes(p.id)) {
        return {
          ...p,
          feesBalance: p.feesBalance - amount
        };
      }
      return p;
    });

    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);

    // Save transaction logs for each charged player
    const logReason = bulkNote.trim() || 'Bulk Charge';
    const newLogs = selectedBulkPlayers.map(id => {
      const player = players.find(p => p.id === id);
      return {
        playerName: player ? player.name : 'Unknown Player',
        change: -amount,
        reason: logReason,
        date: new Date().toISOString().split('T')[0]
      };
    });

    setHistoryLog(prev => [...newLogs, ...prev]);
    setSelectedBulkPlayers([]);
    setBulkNote('Bulk Charge');
    setIsBulkOpen(false);
    alert(`Successfully charged -${settings.currency}${amount} to ${selectedBulkPlayers.length} players!`);
  };

  return (
    <div className="fade-in flex flex-col gap-6 pb-60 md:pb-40">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white/40 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800/40">
        <div>
          <h2 className="text-4xl font-extrabold tracking-wider text-[var(--jersey)] leading-none font-bebas m-0">
            FEES TRACKER
          </h2>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">
            MANAGE MATCH SUBS, REGISTRATION DEBTS, AND FINES
          </p>
        </div>
        <div className="flex flex-wrap gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setIsBulkOpen(true)}
            className="px-4 py-2.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-100 font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-xs hover:shadow-md cursor-pointer active:scale-95"
          >
            <Zap size={14} className="text-emerald-700" />
            Bulk Charge Squad
          </button>
          <button
            type="button"
            onClick={() => setIsReportOpen(true)}
            className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors shadow-xs hover:shadow-md cursor-pointer active:scale-95"
          >
            <Camera size={14} />
            Create Screenshot Report
          </button>
        </div>
      </div>

      {/* Bulk Charge Modal */}
      <Modal
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        title="Bulk Charge Squad"
        maxWidth="max-w-3xl"
      >
        <div className="flex flex-col gap-4 max-h-[85vh] overflow-y-auto pt-1">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Quick Select
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedBulkPlayers(players.map(p => p.id))}
                className="px-2.5 py-1 text-[10px] font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-lg transition-colors cursor-pointer"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setSelectedBulkPlayers([])}
                className="px-2.5 py-1 text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                Deselect All
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Step 1: Select Players */}
            <div className="flex flex-col gap-2 lg:col-span-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center text-[10px] font-black">1</span>
                Select Players ({selectedBulkPlayers.length} Selected)
              </span>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[520px] overflow-y-auto p-1 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800/80 scrollbar-thin">
                {players.map(player => {
                  const isSelected = selectedBulkPlayers.includes(player.id);
                  return (
                    <button
                      key={player.id}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setSelectedBulkPlayers(selectedBulkPlayers.filter(id => id !== player.id));
                        } else {
                          setSelectedBulkPlayers([...selectedBulkPlayers, player.id]);
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer active:scale-95 ${
                        isSelected 
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-500/30 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-300 font-semibold' 
                          : 'bg-white dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {isSelected ? (
                        <CheckSquare size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Square size={14} className="text-slate-400 dark:text-slate-500 shrink-0" />
                      )}
                      <div className="truncate text-xs leading-none">
                        <div className="truncate font-bold text-slate-800 dark:text-slate-200">{player.name}</div>
                        <div className={`text-[10px] mt-0.5 font-mono ${player.feesBalance < 0 ? 'text-red-500 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
                          {player.feesBalance < 0 ? `-${settings.currency}${Math.abs(player.feesBalance)}` : `+${settings.currency}${player.feesBalance}`}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Configure & Apply Charge */}
            <div className="flex flex-col gap-3 bg-slate-50/50 dark:bg-slate-900/30 p-4 rounded-2xl border border-slate-200/30 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center text-[10px] font-black">2</span>
                Charge Setup
              </span>

              {/* Presets */}
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setBulkAmount(settings.startingXiFee.toString());
                    setBulkNote('Starting XI Match Fee');
                  }}
                  className="py-1.5 px-1 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex flex-col items-center justify-center leading-tight active:scale-95 cursor-pointer"
                >
                  <span className="text-slate-400 dark:text-slate-500 uppercase text-[8px] font-extrabold text-center">Start XI</span>
                  <span className="font-bebas text-xs text-emerald-800 dark:text-emerald-400 font-extrabold">{settings.currency}{settings.startingXiFee}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBulkAmount(settings.substituteFee.toString());
                    setBulkNote('Substitute Match Fee');
                  }}
                  className="py-1.5 px-1 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex flex-col items-center justify-center leading-tight active:scale-95 cursor-pointer"
                >
                  <span className="text-slate-400 dark:text-slate-500 uppercase text-[8px] font-extrabold text-center">Sub</span>
                  <span className="font-bebas text-xs text-emerald-800 dark:text-emerald-400 font-extrabold">{settings.currency}{settings.substituteFee}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBulkAmount(settings.trainingFee.toString());
                    setBulkNote('Training Fee');
                  }}
                  className="py-1.5 px-1 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex flex-col items-center justify-center leading-tight active:scale-95 cursor-pointer"
                >
                  <span className="text-slate-400 dark:text-slate-500 uppercase text-[8px] font-extrabold text-center">Training</span>
                  <span className="font-bebas text-xs text-emerald-800 dark:text-emerald-400 font-extrabold">{settings.currency}{settings.trainingFee}</span>
                </button>
              </div>

              {/* Amount input */}
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-3 gap-2 items-center">
                  <label htmlFor="bulk-amount" className="col-span-1 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Amount:</label>
                  <div className="col-span-2 relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-bold text-xs">{settings.currency}</span>
                    <input
                      type="number"
                      id="bulk-amount"
                      value={bulkAmount}
                      onChange={(e) => {
                        setBulkAmount(e.target.value);
                        setBulkNote('Bulk Charge');
                      }}
                      className="w-full pl-6 pr-2 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      min="1"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={applyBulkCharge}
                disabled={selectedBulkPlayers.length === 0}
                className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95 ${
                  selectedBulkPlayers.length > 0 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-slate-300 dark:bg-slate-800 border border-transparent dark:border-slate-700 cursor-not-allowed text-slate-500 dark:text-slate-400'
                }`}
              >
                <UserMinus size={14} />
                Charge {selectedBulkPlayers.length} Players (-{settings.currency}{bulkAmount || '0'})
              </button>
            </div>

          </div>
        </div>
      </Modal>

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* In Debt (Negative Balance) */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-2 border-b border-red-200">
            <span className="text-lg font-bold font-bebas text-red-700 tracking-wider">IN DEBT 🔴</span>
            <span className="text-xs bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded-full">
              {debtPlayers.length} Players
            </span>
          </div>

          {debtPlayers.length === 0 ? (
            <div className="bg-emerald-50 text-emerald-800 border border-emerald-200/50 rounded-2xl p-6 text-center text-sm font-medium">
              🎉 Zero player debts! Everyone is fully paid up.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {debtPlayers.map(player => (
                <div 
                  key={player.id}
                  id={`debt-player-${player.id}`}
                  onClick={() => handleOpenAdjustment(player)}
                  className="m3-card m3-card-interactive p-4 flex justify-between items-center cursor-pointer bg-white"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center font-bold">
                      {player.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{player.name}</h4>
                      <p className="text-xs text-slate-500">Click to adjust</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-red-600 font-bebas">
                      -{settings.currency}{Math.abs(player.feesBalance)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* In Credit (Positive Balance) */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-2 border-b border-emerald-200">
            <span className="text-lg font-bold font-bebas text-emerald-700 tracking-wider">IN CREDIT 🟢</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
              {creditPlayers.length} Players
            </span>
          </div>

          {creditPlayers.length === 0 ? (
            <div className="bg-slate-50 text-slate-500 border border-slate-200/50 rounded-2xl p-6 text-center text-sm font-medium">
              No players currently in credit.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {creditPlayers.map(player => (
                <div 
                  key={player.id}
                  id={`credit-player-${player.id}`}
                  onClick={() => handleOpenAdjustment(player)}
                  className="m3-card m3-card-interactive p-4 flex justify-between items-center cursor-pointer bg-white"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                      {player.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{player.name}</h4>
                      <p className="text-xs text-slate-500">Click to adjust</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-emerald-600 font-bebas">
                      +{settings.currency}{player.feesBalance}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Transaction Logs section to make it robust and high fidelity */}
      <div className="m3-card p-5 bg-white flex flex-col gap-3">
        <h3 className="text-lg font-bold text-[var(--jersey)] font-bebas tracking-wide flex items-center gap-2">
          <History size={16} /> Recent Transactions Activity
        </h3>
        <div className="max-h-[160px] overflow-y-auto flex flex-col gap-2">
          {historyLog.map((log, index) => (
            <div key={index} className="flex justify-between items-center text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex flex-col">
                <span className="font-bold text-slate-800">{log.playerName}</span>
                <span className="text-[10px] text-slate-500">{log.reason} · {log.date}</span>
              </div>
              <span className={`font-bold ${log.change > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {log.change > 0 ? `+${settings.currency}${log.change}` : `-${settings.currency}${Math.abs(log.change)}`}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Total Summary Footer Bar */}
      <div 
        id="fees-summary-bar"
        className="fixed bottom-20 md:bottom-4 left-4 md:left-[240px] right-4 md:right-0 bg-[var(--jersey)] text-[var(--chalk)] z-20 px-5 py-3.5 flex flex-col sm:flex-row justify-between items-center gap-2 rounded-2xl border border-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.35)] md:mx-6"
      >
        <span className="text-sm font-bold font-bebas tracking-wider uppercase">
          CLUB ACCOUNTS STATUS
        </span>
        <div className="flex gap-6 text-sm">
          <span className="flex items-center gap-1.5 font-semibold text-red-400">
            Total Owed To Club: <strong className="text-white text-base font-bebas">{settings.currency}{totalOwedToClub}</strong>
          </span>
          <span className="h-5 w-[1px] bg-slate-700 hidden md:block" />
          <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
            Total Club Owes: <strong className="text-white text-base font-bebas">{settings.currency}{totalClubOwes}</strong>
          </span>
        </div>
      </div>

      {/* Adjustment Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={`Adjust Balance: ${selectedPlayer?.name}`}
      >
        {selectedPlayer && (
          <div className="flex flex-col gap-4">
            <div className="bg-slate-100 p-3 rounded-xl flex justify-between items-center">
              <span className="text-xs font-semibold text-slate-600 uppercase">Current Balance</span>
              <span className={`text-xl font-bold font-bebas ${selectedPlayer.feesBalance < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {selectedPlayer.feesBalance < 0 ? `-${settings.currency}${Math.abs(selectedPlayer.feesBalance)}` : `+${settings.currency}${selectedPlayer.feesBalance}`}
              </span>
            </div>

            {/* Quick Presets */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">QUICK PRESETS</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAdjustment(settings.startingXiFee.toString());
                    setNote('Starting XI Match Fee');
                  }}
                  className="py-2.5 px-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-all flex flex-col items-center justify-center gap-0.5 active:scale-95"
                >
                  <span className="text-slate-500 uppercase text-[9px] tracking-wider font-extrabold text-center leading-none">Starting XI</span>
                  <span className="font-bebas text-base text-emerald-800 font-extrabold">{settings.currency}{settings.startingXiFee}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdjustment(settings.substituteFee.toString());
                    setNote('Substitute Match Fee');
                  }}
                  className="py-2.5 px-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-all flex flex-col items-center justify-center gap-0.5 active:scale-95"
                >
                  <span className="text-slate-500 uppercase text-[9px] tracking-wider font-extrabold text-center leading-none">Substitute</span>
                  <span className="font-bebas text-base text-emerald-800 font-extrabold">{settings.currency}{settings.substituteFee}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdjustment(settings.trainingFee.toString());
                    setNote('Training Fee');
                  }}
                  className="py-2.5 px-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-all flex flex-col items-center justify-center gap-0.5 active:scale-95"
                >
                  <span className="text-slate-500 uppercase text-[9px] tracking-wider font-extrabold text-center leading-none">Training</span>
                  <span className="font-bebas text-base text-emerald-800 font-extrabold">{settings.currency}{settings.trainingFee}</span>
                </button>
              </div>
            </div>

            {/* Custom Input */}
            <div>
              <label htmlFor="custom-amount" className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Custom Amount ({settings.currency})</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{settings.currency}</span>
                <input
                  type="number"
                  id="custom-amount"
                  value={adjustment}
                  onChange={(e) => setAdjustment(e.target.value)}
                  className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-xl bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Enter amount"
                  min="1"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 mt-2">
              <button
                id="btn-add-charge"
                onClick={() => applyAdjustment(false)}
                className="py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <UserMinus size={14} /> Charge (-{settings.currency})
              </button>
              <button
                id="btn-add-payment"
                onClick={() => applyAdjustment(true)}
                className="py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[var(--grass)] hover:bg-emerald-800 flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <UserCheck size={14} /> Pay (+{settings.currency})
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Custom full-bleed pristine Screenshot Report overlay */}
      {isReportOpen && createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/95 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]">
          
          {/* Main Card */}
          <div className="w-full h-[100dvh] sm:h-auto sm:max-w-sm bg-slate-900 text-slate-100 rounded-none sm:rounded-3xl p-6 sm:p-5 border-0 sm:border sm:border-slate-800 shadow-2xl font-sans relative overflow-hidden flex flex-col justify-between sm:justify-start gap-4">
            {/* Elegant pitch pattern overlay */}
            <div className="absolute inset-0 chalk-pitch-texture opacity-5 pointer-events-none" />
            {/* Soft radiant green glow */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

            {/* Content Container to hold Header + Lists */}
            <div className="flex flex-col gap-4 flex-1 min-h-0">
              {/* Header */}
              <div className="text-center border-b border-slate-800 pb-3 relative z-10">
                <h3 className="text-xl font-bold tracking-wider text-white uppercase m-0 leading-none">
                  {settings.clubName}
                </h3>
                <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 m-0 mt-1 font-bold">
                  Debts &amp; Credits Statement
                </p>
              </div>

              {/* Split List (Ultra Compact for Single-Screen Phone Height) */}
              <div className="grid grid-cols-2 gap-4 text-[10px] relative z-10 flex-1 min-h-0">
                
                {/* Left Column: Debts (Red) */}
                <div className="flex flex-col min-h-0">
                  <div className="text-[9px] font-bold text-red-400 uppercase tracking-widest pb-1 border-b border-red-500/25 mb-1.5 flex justify-between">
                    <span>DEBTS ({debtPlayers.length})</span>
                  </div>
                  {debtPlayers.length === 0 ? (
                    <div className="text-slate-500 italic text-[9px] py-4 text-center">No active debts! 🎉</div>
                  ) : (
                    <div className="flex flex-col gap-1 overflow-y-auto pr-0.5 scrollbar-thin flex-1 min-h-0 max-h-[60vh] sm:max-h-[250px]">
                      {debtPlayers.map(p => (
                        <div key={p.id} className="flex justify-between items-center gap-1 font-medium text-slate-300 border-b border-slate-800/40 py-0.5">
                          <span className="truncate text-slate-200 font-medium">{p.name}</span>
                          <span className="font-extrabold text-red-400 shrink-0 font-mono">
                            -{settings.currency}{Math.abs(p.feesBalance)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column: Clean / Credit (Green) */}
                <div className="flex flex-col min-h-0">
                  <div className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest pb-1 border-b border-emerald-500/25 mb-1.5 flex justify-between">
                    <span>CLEAN / CREDIT ({creditPlayers.length})</span>
                  </div>
                  {creditPlayers.length === 0 ? (
                    <div className="text-slate-500 italic text-[9px] py-4 text-center">No credits</div>
                  ) : (
                    <div className="flex flex-col gap-1 overflow-y-auto pr-0.5 scrollbar-thin flex-1 min-h-0 max-h-[60vh] sm:max-h-[250px]">
                      {creditPlayers.map(p => (
                        <div key={p.id} className="flex justify-between items-center gap-1 font-medium text-slate-300 border-b border-slate-800/40 py-0.5">
                          <span className="truncate text-slate-200 font-medium">{p.name}</span>
                          <span className={`font-extrabold shrink-0 font-mono ${p.feesBalance > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                            {p.feesBalance > 0 ? `+${settings.currency}${p.feesBalance}` : `${settings.currency}0`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Action close button integrated elegantly at the bottom of the card */}
            <div className="pt-3 border-t border-slate-800 relative z-10">
              <button
                onClick={() => setIsReportOpen(false)}
                className="w-full py-2.5 px-6 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer border border-slate-700 shadow-md uppercase tracking-wider text-center"
              >
                Close Report
              </button>
            </div>
          </div>

        </div>,
        document.body
      )}

    </div>
  );
}

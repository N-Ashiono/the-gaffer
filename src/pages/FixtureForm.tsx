import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getPlayers, getFixtures, saveFixtures, savePlayers, Player, Fixture, getSettings } from '../data/seed';
import { Save, ArrowLeft, Plus, Minus, Info } from 'lucide-react';

export default function FixtureForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;

  const [players, setPlayers] = useState<Player[]>([]);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [settings] = useState(() => getSettings());

  // Form States
  const [opponent, setOpponent] = useState('');
  const [date, setDate] = useState('');
  const [homeOrAway, setHomeOrAway] = useState<'Home' | 'Away'>('Home');
  const [venue, setVenue] = useState('');
  const [hasPlayed, setHasPlayed] = useState(false);
  const [scoreUs, setScoreUs] = useState('0');
  const [scoreThem, setScoreThem] = useState('0');
  const [selectedLineup, setSelectedLineup] = useState<string[]>([]); // player names
  const [selectedScorers, setSelectedScorers] = useState<string[]>([]); // list of player names (each occurrence = a goal)
  const [notes, setNotes] = useState('');

  // Validation Error
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadedPlayers = getPlayers();
    const loadedFixtures = getFixtures();
    setPlayers(loadedPlayers);
    setFixtures(loadedFixtures);

    if (isEdit) {
      const match = loadedFixtures.find(f => f.id === id);
      if (match) {
        setOpponent(match.opponent);
        setDate(match.date);
        setHomeOrAway(match.homeOrAway);
        setVenue(match.venue);
        setNotes(match.notes || '');
        setSelectedLineup(match.lineup || []);
        setSelectedScorers(match.scorers || []);
        
        if (match.result) {
          setHasPlayed(true);
          const [us, them] = match.result.split('-');
          setScoreUs(us);
          setScoreThem(them);
        }
      }
    }
  }, [id, isEdit]);

  const togglePlayerInLineup = (playerName: string) => {
    setError(null);
    if (selectedLineup.includes(playerName)) {
      setSelectedLineup(selectedLineup.filter(name => name !== playerName));
      // Also remove scorer if they were removed from lineup (optional but safe)
      setSelectedScorers(selectedScorers.filter(name => name !== playerName));
    } else {
      if (selectedLineup.length >= 11) {
        setError('A standard lineup requires exactly 11 players. Please deselect someone first.');
        return;
      }
      setSelectedLineup([...selectedLineup, playerName]);
    }
  };

  const handleAddGoal = (playerName: string) => {
    setSelectedScorers([...selectedScorers, playerName]);
  };

  const handleRemoveGoal = (playerName: string) => {
    const idx = selectedScorers.indexOf(playerName);
    if (idx > -1) {
      const newScorers = [...selectedScorers];
      newScorers.splice(idx, 1);
      setSelectedScorers(newScorers);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!opponent.trim()) {
      setError('Opponent name is required.');
      return;
    }
    if (!date) {
      setError('Match date is required.');
      return;
    }
    if (!venue.trim()) {
      setError('Match venue is required.');
      return;
    }
    if (selectedLineup.length !== 11) {
      setError(`Starting XI lineup must contain exactly 11 players. (Currently: ${selectedLineup.length}/11 selected)`);
      return;
    }

    const resultStr = hasPlayed ? `${scoreUs}-${scoreThem}` : undefined;

    // Auto-update goals stats if result is filled and this is a newly logged score
    if (hasPlayed) {
      // For simplicity, we can update player statistics in localStorage dynamically on match log!
      // Let's count goals scored by each player in this match and increment their goals counter.
      // If it's a new result, or if we edit, let's update players' appearances, goals, etc.
      // To keep it simple and robust, let's compute real-time goals and appearances updates if requested!
      // Let's increment goals of scorers, appearances of lineup for a fully interactive experience.
      const currentMatch = fixtures.find(f => f.id === id);
      const isNewResult = hasPlayed && (!currentMatch || !currentMatch.result);
      
      if (isNewResult) {
        const updatedPlayers = players.map(p => {
          const matchScorersCount = selectedScorers.filter(name => name === p.name).length;
          const appeared = selectedLineup.includes(p.name);
          return {
            ...p,
            appearances: p.appearances + (appeared ? 1 : 0),
            goals: p.goals + matchScorersCount
          };
        });
        savePlayers(updatedPlayers);
      }
    }

    const updatedFixture: Fixture = {
      id: isEdit ? id! : `f-${Date.now()}`,
      opponent: opponent.trim(),
      date,
      homeOrAway,
      venue: venue.trim(),
      result: resultStr,
      lineup: selectedLineup,
      scorers: hasPlayed ? selectedScorers : [],
      notes: notes.trim()
    };

    let updatedFixtures: Fixture[] = [];
    if (isEdit) {
      updatedFixtures = fixtures.map(f => f.id === id ? updatedFixture : f);
    } else {
      updatedFixtures = [updatedFixture, ...fixtures];
    }

    saveFixtures(updatedFixtures);
    navigate('/fixtures');
  };

  return (
    <div className="fade-in flex flex-col gap-6 max-w-2xl mx-auto pb-12">
      
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-3xl font-extrabold tracking-wider text-[var(--jersey)] leading-none font-bebas m-0">
            {isEdit ? 'EDIT FIXTURE DETAILS' : 'ADD NEW FIXTURE'}
          </h2>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">
            {isEdit ? 'UPDATE OPPONENT, VENUE AND POST-MATCH REPORT' : 'SCHEDULE MATCHDAY AND SQUAD SHEET'}
          </p>
        </div>
      </div>

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="m3-card bg-white p-6 md:p-8 flex flex-col gap-5">
        
        {/* Inline Error Bar */}
        {error && (
          <div className="p-3 bg-red-100 border border-red-200 text-red-800 rounded-xl text-xs font-semibold flex items-center gap-2">
            <Info size={16} /> {error}
          </div>
        )}

        {/* Basic Fields Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="opponent" className="block text-xs font-bold text-slate-500 uppercase mb-1">Opponent Name</label>
            <input
              type="text"
              id="opponent"
              value={opponent}
              onChange={(e) => setOpponent(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              placeholder="e.g. Red Lion Rangers"
              required
            />
          </div>

          <div>
            <label htmlFor="date" className="block text-xs font-bold text-slate-500 uppercase mb-1">Match Date</label>
            <input
              type="date"
              id="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              required
            />
          </div>
        </div>

        {/* Home/Away Toggle and Venue */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Venue Type</label>
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setHomeOrAway('Home')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
                  homeOrAway === 'Home' 
                    ? 'bg-white text-[var(--grass)] shadow-xs' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🏠 Home
              </button>
              <button
                type="button"
                onClick={() => setHomeOrAway('Away')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
                  homeOrAway === 'Away' 
                    ? 'bg-white text-[var(--grass)] shadow-xs' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                ✈️ Away
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="venue" className="block text-xs font-bold text-slate-500 uppercase mb-1">Pitch / Venue Location</label>
            <input
              type="text"
              id="venue"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              placeholder="e.g. Park Road Rec (Pitch 2)"
              required
            />
          </div>
        </div>

        {/* Has played post-match results toggle */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-800">Has this match been played?</h4>
              <p className="text-xs text-slate-500">Enable to log final score, scorers and player stats</p>
            </div>
            <label htmlFor="hasPlayedToggle" className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                id="hasPlayedToggle"
                checked={hasPlayed} 
                onChange={(e) => setHasPlayed(e.target.checked)}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--grass)]" />
            </label>
          </div>

          {hasPlayed && (
            <div className="grid grid-cols-2 gap-4 mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 animate-[fadeIn_0.15s_ease-out]">
              <div>
                <label htmlFor="scoreUs" className="block text-xs font-bold text-slate-500 uppercase mb-1">Our Score ({settings.clubName})</label>
                <input
                  type="number"
                  id="scoreUs"
                  value={scoreUs}
                  onChange={(e) => setScoreUs(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  min="0"
                />
              </div>

              <div>
                <label htmlFor="scoreThem" className="block text-xs font-bold text-slate-500 uppercase mb-1">Their Score (Opponent)</label>
                <input
                  type="number"
                  id="scoreThem"
                  value={scoreThem}
                  onChange={(e) => setScoreThem(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  min="0"
                />
              </div>
            </div>
          )}
        </div>

        {/* Lineup Selector (Exactly 11 required) */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-sm font-bold text-slate-800">
              Select Starting XI Lineup <span className="text-xs font-normal text-slate-500">({selectedLineup.length}/11 chosen)</span>
            </h4>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">
              4-4-2 Grid
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {players.map(p => {
              const isSelected = selectedLineup.includes(p.name);
              return (
                <button
                  type="button"
                  key={p.id}
                  id={`lineup-toggle-${p.id}`}
                  onClick={() => togglePlayerInLineup(p.name)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold text-left border flex items-center justify-between transition-all ${
                    isSelected 
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold shadow-xs' 
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate">{p.name}</span>
                  {isSelected && <span className="text-emerald-600 font-bold">✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scorers selection (Multiple entries allowed) */}
        {hasPlayed && selectedLineup.length > 0 && (
          <div className="pt-3 border-t border-slate-100">
            <h4 className="text-sm font-bold text-slate-800 mb-2">
              Log Goals &amp; Scorers <span className="text-xs font-normal text-slate-500">(Click + for brace/hat-trick)</span>
            </h4>

            <div className="flex flex-col gap-2 max-h-[180px] overflow-y-auto">
              {selectedLineup.map((playerName, i) => {
                const goalsCount = selectedScorers.filter(name => name === playerName).length;
                return (
                  <div key={i} className="flex justify-between items-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-xs font-bold text-slate-800">{playerName}</span>
                    <div className="flex items-center gap-2">
                      {goalsCount > 0 && (
                        <span className="text-xs bg-amber-100 text-amber-800 font-black px-2 py-0.5 rounded-md">
                          ⚽ {goalsCount} Goal{goalsCount > 1 ? 's' : ''}
                        </span>
                      )}
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleRemoveGoal(playerName)}
                          className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold text-xs"
                          disabled={goalsCount === 0}
                        >
                          <Minus size={10} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddGoal(playerName)}
                          className="w-6 h-6 rounded-lg bg-[var(--grass)] text-white hover:bg-emerald-800 flex items-center justify-center font-bold text-xs"
                        >
                          <Plus size={10} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Notes */}
        <div className="pt-3 border-t border-slate-100">
          <label htmlFor="notes" className="block text-xs font-bold text-slate-500 uppercase mb-1">Matchday Notes / Tactics</label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white h-24"
            placeholder="e.g. Smashed them in the second half. Tactics: high pressing, fast transition."
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          id="btn-save-fixture"
          className="w-full py-3 bg-[var(--grass)] hover:bg-emerald-800 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-md mt-2"
        >
          <Save size={16} /> Save Fixture Matchday
        </button>

      </form>

    </div>
  );
}

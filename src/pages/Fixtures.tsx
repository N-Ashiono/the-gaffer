import React, { useState, useEffect } from 'react';
import { getFixtures, Fixture, getSettings } from '../data/seed';
import { Plus, Calendar, ShieldAlert, CheckCircle2, ChevronRight, Award, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Fixtures() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [settings, setSettings] = useState(() => getSettings());

  useEffect(() => {
    setFixtures(getFixtures());

    const handleUpdate = () => {
      setSettings(getSettings());
      setFixtures(getFixtures());
    };
    window.addEventListener('gaffer_settings_updated', handleUpdate);
    return () => {
      window.removeEventListener('gaffer_settings_updated', handleUpdate);
    };
  }, []);

  const todayStr = '2026-06-25'; // Simulated local date based on system clock
  const today = new Date(todayStr);

  // Group into upcoming and results
  const upcoming = fixtures
    .filter(f => !f.result && new Date(f.date) >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const results = fixtures
    .filter(f => f.result || new Date(f.date) < today)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Delete fixture helper
  const handleDeleteFixture = (id: string, e: React.MouseEvent) => {
    e.preventDefault(); // prevent navigation
    if (confirm('Are you sure you want to delete this fixture?')) {
      const updated = fixtures.filter(f => f.id !== id);
      setFixtures(updated);
      localStorage.setItem('gaffer_fixtures', JSON.stringify(updated));
    }
  };

  return (
    <div className="fade-in flex flex-col gap-6 pb-12">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-4xl font-extrabold tracking-wider text-[var(--jersey)] leading-none font-bebas m-0">
            SEASON FIXTURES &amp; RESULTS
          </h2>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">
            MANAGEMENT HUB FOR UPCOMING CLASHES AND POST-MATCH ANALYSIS
          </p>
        </div>

        <Link 
          to="/fixtures/new" 
          id="btn-add-fixture-link"
          className="bg-[var(--grass)] hover:bg-emerald-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-md shrink-0"
        >
          <Plus size={16} /> Add Fixture
        </Link>
      </div>

      {/* Grid for Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* UPCOMING MATCHES Column */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-2 border-b border-amber-200">
            <span className="text-lg font-bold font-bebas text-amber-700 tracking-wider flex items-center gap-1.5">
              <Calendar size={18} /> UPCOMING CLASHES
            </span>
            <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
              {upcoming.length} Matches
            </span>
          </div>

          {upcoming.length === 0 ? (
            <div className="bg-slate-50 text-slate-500 border border-slate-200/50 rounded-2xl p-6 text-center text-sm font-medium">
              No upcoming matches scheduled. Click "Add Fixture" to create one.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {upcoming.map((fixture) => (
                <Link 
                  key={fixture.id}
                  to={`/fixtures/${fixture.id}`}
                  id={`upcoming-fixture-${fixture.id}`}
                  className="m3-card m3-card-interactive p-5 bg-white flex justify-between items-center group relative border border-[var(--mud)]/5"
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        fixture.homeOrAway === 'Home' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-indigo-100 text-indigo-800'
                      }`}>
                        {fixture.homeOrAway}
                      </span>
                      <span className="text-slate-400 text-xs font-semibold">{fixture.date}</span>
                    </div>

                    <h4 className="text-lg font-bold text-slate-800 uppercase font-bebas tracking-wide truncate">
                      {settings.clubName} <span className="text-slate-400 font-sans font-medium text-xs">vs</span> {fixture.opponent}
                    </h4>

                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      📍 {fixture.venue}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleDeleteFixture(fixture.id, e)}
                      id={`delete-fixture-btn-${fixture.id}`}
                      className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-all"
                      title="Delete fixture"
                    >
                      <Trash2 size={15} />
                    </button>
                    <ChevronRight size={18} className="text-slate-400 group-hover:text-slate-800 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* RESULTS Column */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-2 border-b border-emerald-200">
            <span className="text-lg font-bold font-bebas text-emerald-700 tracking-wider flex items-center gap-1.5">
              <CheckCircle2 size={18} /> MATCH RESULTS
            </span>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
              {results.length} Played
            </span>
          </div>

          {results.length === 0 ? (
            <div className="bg-slate-50 text-slate-500 border border-slate-200/50 rounded-2xl p-6 text-center text-sm font-medium">
              No match results recorded yet.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {results.map((fixture) => {
                // Determine Win/Loss/Draw
                let outcomeLabel = 'D';
                let outcomeClass = 'bg-slate-100 text-slate-800';
                
                if (fixture.result) {
                  const [us, them] = fixture.result.split('-').map(Number);
                  if (us > them) {
                    outcomeLabel = 'W';
                    outcomeClass = 'bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold';
                  } else if (us < them) {
                    outcomeLabel = 'L';
                    outcomeClass = 'bg-red-100 text-red-800 border border-red-200 font-bold';
                  } else {
                    outcomeLabel = 'D';
                    outcomeClass = 'bg-amber-100 text-amber-800 border border-amber-200 font-bold';
                  }
                }

                return (
                  <Link 
                    key={fixture.id}
                    to={`/fixtures/${fixture.id}`}
                    id={`past-fixture-${fixture.id}`}
                    className="m3-card m3-card-interactive p-5 bg-white flex justify-between items-center group relative border border-[var(--mud)]/5"
                  >
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-slate-400 text-xs font-semibold">{fixture.date}</span>
                        <span className="text-slate-400 text-xs">•</span>
                        <span className="text-slate-500 text-xs font-medium">{fixture.homeOrAway}</span>
                      </div>

                      <h4 className="text-lg font-bold text-slate-800 uppercase font-bebas tracking-wide truncate">
                        {settings.clubName} <span className="text-slate-400 font-sans font-medium text-xs">vs</span> {fixture.opponent}
                      </h4>

                      {fixture.scorers && fixture.scorers.length > 0 && (
                        <div className="text-[10px] text-slate-500 truncate mt-1 flex items-center gap-1.5">
                          <span>⚽ Goals:</span>
                          <span className="font-semibold text-slate-700">{fixture.scorers.join(', ')}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right flex flex-col items-end gap-1 shrink-0">
                        <span className="text-2xl font-black font-bebas text-slate-800 leading-none">
                          {fixture.result || 'P-P'}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${outcomeClass}`}>
                          {outcomeLabel}
                        </span>
                      </div>

                      <button
                        onClick={(e) => handleDeleteFixture(fixture.id, e)}
                        id={`delete-result-btn-${fixture.id}`}
                        className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-all"
                        title="Delete record"
                      >
                        <Trash2 size={15} />
                      </button>

                      <ChevronRight size={18} className="text-slate-400 group-hover:text-slate-800 transition-colors" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

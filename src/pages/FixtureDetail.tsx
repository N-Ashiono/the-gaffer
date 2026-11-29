import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getFixtures, getSettings, Fixture } from '../data/seed';
import { ArrowLeft, Edit3, Calendar, MapPin, Award, Shield, FileText } from 'lucide-react';
import PitchLineup from '../components/PitchLineup';

export default function FixtureDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [fixture, setFixture] = useState<Fixture | null>(null);
  const [settings, setSettings] = useState(() => getSettings());

  useEffect(() => {
    const loaded = getFixtures();
    const found = loaded.find(f => f.id === id);
    if (found) {
      setFixture(found);
    }
  }, [id]);

  if (!fixture) {
    return (
      <div className="text-center py-12 flex flex-col items-center gap-3">
        <p className="text-slate-500 italic">Fixture not found or has been deleted.</p>
        <Link to="/fixtures" className="text-emerald-700 font-bold hover:underline">
          Back to Fixtures
        </Link>
      </div>
    );
  }

  // Determine win / draw / loss badge
  let outcomeBadge = null;
  if (fixture.result) {
    const [us, them] = fixture.result.split('-').map(Number);
    if (us > them) {
      outcomeBadge = <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase">WIN</span>;
    } else if (us < them) {
      outcomeBadge = <span className="bg-red-100 text-red-800 border border-red-200 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase">DEFEAT</span>;
    } else {
      outcomeBadge = <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase">DRAW</span>;
    }
  }

  return (
    <div className="fade-in flex flex-col gap-6 max-w-4xl mx-auto pb-12">
      
      {/* Top Header Controls */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-200">
        <button
          type="button"
          onClick={() => navigate('/fixtures')}
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Fixtures
        </button>

        <Link
          to={`/fixtures/${fixture.id}/edit`}
          id="btn-edit-fixture-link"
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100 hover:bg-amber-200 px-3.5 py-2 rounded-xl transition-colors shadow-xs"
        >
          <Edit3 size={14} /> Edit Match Report
        </Link>
      </div>

      {/* Main Fixture Headliner */}
      <div className="m3-card p-6 bg-gradient-to-br from-[#1A1A2E] to-[#111122] text-white flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="absolute inset-0 chalk-pitch-texture opacity-5 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center gap-2">
          <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-widest ${
            fixture.homeOrAway === 'Home' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-indigo-500/20 text-indigo-300'
          }`}>
            {fixture.homeOrAway === 'Home' ? '🏠 HOME FIXTURE' : '✈️ AWAY MATCH'}
          </span>

          <h2 className="text-5xl font-black tracking-wider uppercase font-bebas text-white mt-2 leading-none">
            {settings.clubName} <span className="text-slate-400 font-sans font-medium text-lg lowercase">vs</span> {fixture.opponent}
          </h2>

          {fixture.result ? (
            <div className="flex flex-col items-center gap-2 mt-4">
              <span className="text-6xl font-black font-bebas text-white tracking-widest leading-none">
                {fixture.result}
              </span>
              {outcomeBadge}
            </div>
          ) : (
            <div className="mt-4 bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider animate-pulse">
              ⚽ Match Scheduled
            </div>
          )}
        </div>
      </div>

      {/* Content Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Pitch formation visual column (7 columns wide) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="m3-card bg-white p-5 flex flex-col gap-4">
            <PitchLineup lineup={fixture.lineup || []} />
          </div>
        </div>

        {/* Notes and stats side column (5 columns wide) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Match facts */}
          <div className="m3-card p-5 bg-white flex flex-col gap-4">
            <h3 className="text-base font-bold text-[var(--jersey)] font-bebas border-b border-slate-100 pb-1.5 tracking-wider flex items-center gap-1.5">
              <Calendar size={16} /> MATCH FACTS
            </h3>

            <div className="flex flex-col gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-slate-100 text-slate-600 rounded-lg">
                  <Calendar size={14} />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">DATE</span>
                  <span className="font-semibold text-slate-700">{fixture.date}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-slate-100 text-slate-600 rounded-lg">
                  <MapPin size={14} />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">LOCATION VENUE</span>
                  <span className="font-semibold text-slate-700">{fixture.venue}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Scorers facts */}
          {fixture.result && (
            <div className="m3-card p-5 bg-white flex flex-col gap-4">
              <h3 className="text-base font-bold text-[var(--jersey)] font-bebas border-b border-slate-100 pb-1.5 tracking-wider flex items-center gap-1.5">
                <Award size={16} /> GOALSCORERS
              </h3>

              {fixture.scorers && fixture.scorers.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {fixture.scorers.map((scorer, i) => (
                    <div key={i} className="flex justify-between items-center text-xs p-2 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-800">
                      <span>⚽ {scorer}</span>
                      <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Goal Scored
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No goalscorers logged for this match.</p>
              )}
            </div>
          )}

          {/* Notes Card */}
          <div className="m3-card p-5 bg-white flex flex-col gap-4">
            <h3 className="text-base font-bold text-[var(--jersey)] font-bebas border-b border-slate-100 pb-1.5 tracking-wider flex items-center gap-1.5">
              <FileText size={16} /> MANAGER NOTES
            </h3>

            <div className="text-xs text-slate-600 leading-relaxed bg-[var(--m3-surface-variant)] p-3.5 rounded-2xl border border-[var(--mud)]/5 min-h-[100px]">
              {fixture.notes || "No manager tactical notes logged for this matchday."}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

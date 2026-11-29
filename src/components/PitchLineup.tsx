interface PitchLineupProps {
  lineup: string[]; // 11 names
}

export default function PitchLineup({ lineup = [] }: PitchLineupProps) {
  // Pad lineup to ensure we have elements to show
  const squad = [...lineup];
  while (squad.length < 11) {
    squad.push('No Player');
  }

  // 4-4-2 positions mapping from indices
  // GK: index 0
  // DEF: indices 1, 2, 3, 4 (Left back to Right back)
  // MID: indices 5, 6, 7, 8 (Left mid to Right mid)
  // FWD: indices 9, 10 (Left forward, Right forward)
  const gk = [squad[0]];
  const def = [squad[1], squad[2], squad[3], squad[4]];
  const mid = [squad[5], squad[6], squad[7], squad[8]];
  const fwd = [squad[9], squad[10]];

  return (
    <div className="w-full flex flex-col items-center">
      {/* Pitch Header */}
      <div className="mb-3 text-center">
        <span className="font-bebas text-lg tracking-wider text-[var(--grass)] bg-[var(--m3-primary-container)] text-[var(--m3-on-primary-container)] px-3 py-1 rounded-full text-xs font-semibold">
          Starting XI: 4-4-2 Formation
        </span>
      </div>

      {/* CSS-drawn Pitch Container */}
      <div 
        id="pitch-canvas"
        className="relative w-full max-w-lg aspect-[3/4] bg-[var(--grass)] border-4 border-emerald-950/20 rounded-2xl p-4 overflow-hidden shadow-lg select-none"
      >
        {/* Pitch Stripes/Lines */}
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-700/10 via-emerald-800/10 to-emerald-700/10 pointer-events-none" />
        
        {/* Pitch mowing line stripes */}
        <div className="absolute inset-0 flex flex-col pointer-events-none opacity-15">
          {Array.from({ length: 8 }).map((_, i) => (
            <div 
              key={i} 
              className={`flex-1 ${i % 2 === 0 ? 'bg-black/10' : 'bg-white/10'}`} 
            />
          ))}
        </div>

        {/* Outer White Pitch Boundary Margin */}
        <div className="absolute inset-2 border border-white/60 rounded-xl pointer-events-none">
          {/* Halfway line */}
          <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-white/60" />
          
          {/* Centre circle */}
          <div className="absolute top-1/2 left-1/2 w-24 h-24 -mt-12 -ml-12 border border-white/60 rounded-full" />
          
          {/* Centre spot */}
          <div className="absolute top-1/2 left-1/2 w-2 h-2 -mt-1 -ml-1 bg-white/80 rounded-full" />

          {/* Top Penalty Box (Away goal side) */}
          <div className="absolute top-0 left-1/2 w-44 h-16 -ml-22 border-b border-l border-r border-white/60">
            {/* Top Penalty Arc */}
            <div className="absolute bottom-[-16px] left-1/2 w-20 h-10 -ml-10 border-b border-l border-r border-white/60 rounded-b-full" />
            {/* Penalty Spot */}
            <div className="absolute bottom-3 left-1/2 w-1.5 h-1.5 -ml-0.75 bg-white/80 rounded-full" />
            {/* Goal Area */}
            <div className="absolute top-0 left-1/2 w-20 h-6 -ml-10 border-b border-l border-r border-white/60" />
          </div>

          {/* Bottom Penalty Box (Home goal side / GK side) */}
          <div className="absolute bottom-0 left-1/2 w-44 h-16 -ml-22 border-t border-l border-r border-white/60">
            {/* Bottom Penalty Arc */}
            <div className="absolute top-[-16px] left-1/2 w-20 h-10 -ml-10 border-t border-l border-r border-white/60 rounded-t-full" />
            {/* Penalty Spot */}
            <div className="absolute top-3 left-1/2 w-1.5 h-1.5 -ml-0.75 bg-white/80 rounded-full" />
            {/* Goal Area */}
            <div className="absolute bottom-0 left-1/2 w-20 h-6 -ml-10 border-t border-l border-r border-white/60" />
          </div>
        </div>

        {/* Players Formation Grid Overlay */}
        <div className="relative h-full w-full z-10 flex flex-col justify-between py-6">
          
          {/* FWDs Row (Top) */}
          <div className="flex justify-around px-8">
            {fwd.map((name, i) => (
              <PlayerChip key={`fwd-${i}`} name={name} role="ST" />
            ))}
          </div>

          {/* MIDs Row */}
          <div className="flex justify-around px-2">
            {mid.map((name, i) => {
              let role = 'CM';
              if (i === 0) role = 'LM';
              if (i === 3) role = 'RM';
              return <PlayerChip key={`mid-${i}`} name={name} role={role} />;
            })}
          </div>

          {/* DEFs Row */}
          <div className="flex justify-around px-2">
            {def.map((name, i) => {
              let role = 'CB';
              if (i === 0) role = 'LB';
              if (i === 3) role = 'RB';
              return <PlayerChip key={`def-${i}`} name={name} role={role} />;
            })}
          </div>

          {/* GK Row (Bottom) */}
          <div className="flex justify-center">
            {gk.map((name, i) => (
              <PlayerChip key={`gk-${i}`} name={name} role="GK" />
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}

function PlayerChip({ name, role }: { name: string; role: string; key?: string }) {
  const isFallback = name === 'No Player' || !name;
  return (
    <div className="flex flex-col items-center gap-1 min-w-[70px] max-w-[90px] text-center transform hover:scale-105 transition-transform duration-150">
      {/* Player Jersey / Badge Circle */}
      <div 
        className={`w-10 h-10 rounded-full flex flex-col items-center justify-center shadow-md border-2 transition-colors ${
          isFallback 
            ? 'bg-emerald-900/60 border-dashed border-white/30 text-white/50' 
            : 'bg-[var(--jersey)] border-amber-400 text-white'
        }`}
      >
        <span className="text-[10px] font-bold tracking-tight">{role}</span>
      </div>

      {/* Player Name Tag */}
      <div 
        className={`px-2 py-0.5 rounded-md text-[10px] font-bold truncate max-w-full shadow-xs ${
          isFallback 
            ? 'bg-emerald-950/40 text-emerald-300/60 border border-emerald-800/20' 
            : 'bg-[var(--m3-surface)] text-[var(--text)] border border-[var(--mud)]/10'
        }`}
      >
        {isFallback ? 'EMPTY' : name}
      </div>
    </div>
  );
}

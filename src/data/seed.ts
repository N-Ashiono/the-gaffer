export interface Player {
  id: string;
  name: string;
  feesBalance: number; // in £, negative = in debt, positive = in credit
  goals: number;
  assists: number;
  appearances: number;
  yellowCards: number;
  redCards: number;
}

export interface Fixture {
  id: string;
  opponent: string;
  date: string; // YYYY-MM-DD
  homeOrAway: 'Home' | 'Away';
  venue: string;
  result?: string; // e.g. "3-1" (optional, undefined for upcoming)
  lineup?: string[]; // array of 11 player names from squad
  scorers?: string[]; // array of player names (each occurrence = a goal)
  notes?: string;
}

export interface LaundryState {
  currentIdx: number; // Index of player in players array whose turn it is
  history: string[]; // names of the last 3 players who did laundry
}

const DEFAULT_PLAYERS: Player[] = [
  { id: 'p1', name: 'Jack Marsh', feesBalance: -15, goals: 8, assists: 4, appearances: 15, yellowCards: 1, redCards: 0 },
  { id: 'p2', name: 'Danny Toole', feesBalance: 20, goals: 3, assists: 6, appearances: 18, yellowCards: 3, redCards: 1 },
  { id: 'p3', name: 'Priya Osei', feesBalance: -30, goals: 12, assists: 5, appearances: 20, yellowCards: 0, redCards: 0 },
  { id: 'p4', name: 'Sam Fletcher', feesBalance: 10, goals: 1, assists: 1, appearances: 12, yellowCards: 2, redCards: 0 },
  { id: 'p5', name: 'Mo Aziz', feesBalance: 40, goals: 6, assists: 8, appearances: 16, yellowCards: 1, redCards: 0 },
  { id: 'p6', name: 'Chris Wilde', feesBalance: -5, goals: 0, assists: 1, appearances: 14, yellowCards: 4, redCards: 0 },
  { id: 'p7', name: 'Liam Rao', feesBalance: 30, goals: 4, assists: 2, appearances: 11, yellowCards: 2, redCards: 1 },
  { id: 'p8', name: 'Bex Turner', feesBalance: -10, goals: 10, assists: 3, appearances: 17, yellowCards: 1, redCards: 0 },
  { id: 'p9', name: 'Tom Nkosi', feesBalance: 15, goals: 2, assists: 7, appearances: 19, yellowCards: 0, redCards: 0 },
  { id: 'p10', name: 'Frankie Byrne', feesBalance: 0, goals: 7, assists: 5, appearances: 13, yellowCards: 2, redCards: 0 },
  { id: 'p11', name: 'Ash Patel', feesBalance: -20, goals: 5, assists: 3, appearances: 15, yellowCards: 1, redCards: 0 },
  { id: 'p12', name: 'Jordan Cole', feesBalance: 25, goals: 9, assists: 2, appearances: 14, yellowCards: 3, redCards: 0 }
];

const DEFAULT_LAUNDRY: LaundryState = {
  currentIdx: 0, // Jack Marsh
  history: ['Jordan Cole', 'Ash Patel', 'Frankie Byrne']
};

const DEFAULT_FIXTURES: Fixture[] = [
  {
    id: 'f1',
    opponent: 'Park Rovers',
    date: '2026-05-17',
    homeOrAway: 'Home',
    result: '3-1',
    venue: 'Park Road Rec (Pitch 2)',
    lineup: ['Jack Marsh', 'Danny Toole', 'Priya Osei', 'Sam Fletcher', 'Mo Aziz', 'Chris Wilde', 'Bex Turner', 'Tom Nkosi', 'Frankie Byrne', 'Ash Patel', 'Jordan Cole'],
    scorers: ['Priya Osei', 'Priya Osei', 'Jack Marsh'],
    notes: 'Cracking performance to start the season. Priya was unstoppable upfront.'
  },
  {
    id: 'f2',
    opponent: 'Athletic Club de Grass',
    date: '2026-05-24',
    homeOrAway: 'Away',
    result: '2-2',
    venue: 'Muddy Meadows',
    lineup: ['Jack Marsh', 'Danny Toole', 'Priya Osei', 'Mo Aziz', 'Chris Wilde', 'Liam Rao', 'Bex Turner', 'Tom Nkosi', 'Frankie Byrne', 'Ash Patel', 'Jordan Cole'],
    scorers: ['Jordan Cole', 'Mo Aziz'],
    notes: 'Slogged out a draw on a waterlogged pitch. Showed great character to come back from 2-0 down.'
  },
  {
    id: 'f3',
    opponent: 'Pub Tigers FC',
    date: '2026-05-31',
    homeOrAway: 'Home',
    result: '4-0',
    venue: 'Park Road Rec (Pitch 1)',
    lineup: ['Danny Toole', 'Priya Osei', 'Sam Fletcher', 'Mo Aziz', 'Chris Wilde', 'Liam Rao', 'Bex Turner', 'Tom Nkosi', 'Frankie Byrne', 'Ash Patel', 'Jordan Cole'],
    scorers: ['Priya Osei', 'Priya Osei', 'Bex Turner', 'Frankie Byrne'],
    notes: 'Clean sheet! The lads defended like warriors. Danny ran the midfield.'
  },
  {
    id: 'f4',
    opponent: 'Real Muddy FC',
    date: '2026-06-07',
    homeOrAway: 'Away',
    result: '1-3',
    venue: 'The Mud Bowl',
    lineup: ['Jack Marsh', 'Danny Toole', 'Priya Osei', 'Sam Fletcher', 'Mo Aziz', 'Liam Rao', 'Bex Turner', 'Tom Nkosi', 'Frankie Byrne', 'Ash Patel', 'Jordan Cole'],
    scorers: ['Jordan Cole'],
    notes: 'First defeat of the season. Need to watch the tackles next time. Danny saw red.'
  },
  {
    id: 'f5',
    opponent: 'Old Boys United',
    date: '2026-06-14',
    homeOrAway: 'Home',
    result: '2-1',
    venue: 'Park Road Rec (Pitch 2)',
    lineup: ['Jack Marsh', 'Priya Osei', 'Sam Fletcher', 'Mo Aziz', 'Chris Wilde', 'Liam Rao', 'Bex Turner', 'Tom Nkosi', 'Frankie Byrne', 'Ash Patel', 'Jordan Cole'],
    scorers: ['Jack Marsh', 'Ash Patel'],
    notes: 'Superb win against the league leaders. Ash got the winner in the 89th minute!'
  },
  {
    id: 'f6',
    opponent: 'Red Lion Rangers',
    date: '2026-06-28',
    homeOrAway: 'Home',
    venue: 'Park Road Rec (Pitch 2)'
  },
  {
    id: 'f7',
    opponent: 'Inter Beer',
    date: '2026-07-05',
    homeOrAway: 'Away',
    venue: "St George's Playing Fields"
  },
  {
    id: 'f8',
    opponent: 'Dynamo Drunkards',
    date: '2026-07-12',
    homeOrAway: 'Home',
    venue: 'Park Road Rec (Pitch 1)'
  }
];

export function getPlayers(): Player[] {
  const data = localStorage.getItem('gaffer_players');
  if (!data) {
    localStorage.setItem('gaffer_players', JSON.stringify(DEFAULT_PLAYERS));
    return DEFAULT_PLAYERS;
  }
  return JSON.parse(data);
}

import { autoSyncToSupabase } from './supabase';

export function savePlayers(players: Player[]): void {
  localStorage.setItem('gaffer_players', JSON.stringify(players));
  autoSyncToSupabase().catch(err => console.error('Supabase auto-sync failed:', err));
}

export function getFixtures(): Fixture[] {
  const data = localStorage.getItem('gaffer_fixtures');
  if (!data) {
    localStorage.setItem('gaffer_fixtures', JSON.stringify(DEFAULT_FIXTURES));
    return DEFAULT_FIXTURES;
  }
  return JSON.parse(data);
}

export function saveFixtures(fixtures: Fixture[]): void {
  localStorage.setItem('gaffer_fixtures', JSON.stringify(fixtures));
  autoSyncToSupabase().catch(err => console.error('Supabase auto-sync failed:', err));
}

export function getLaundry(): LaundryState {
  const data = localStorage.getItem('gaffer_laundry');
  if (!data) {
    localStorage.setItem('gaffer_laundry', JSON.stringify(DEFAULT_LAUNDRY));
    return DEFAULT_LAUNDRY;
  }
  return JSON.parse(data);
}

export function saveLaundry(laundry: LaundryState): void {
  localStorage.setItem('gaffer_laundry', JSON.stringify(laundry));
  autoSyncToSupabase().catch(err => console.error('Supabase auto-sync failed:', err));
}

// Full Reset to default seed
export function resetAllData(): void {
  localStorage.setItem('gaffer_players', JSON.stringify(DEFAULT_PLAYERS));
  localStorage.setItem('gaffer_fixtures', JSON.stringify(DEFAULT_FIXTURES));
  localStorage.setItem('gaffer_laundry', JSON.stringify(DEFAULT_LAUNDRY));
  localStorage.setItem('gaffer_settings', JSON.stringify(DEFAULT_SETTINGS));
  autoSyncToSupabase().catch(err => console.error('Supabase auto-sync failed:', err));
}

export interface AppSettings {
  clubName: string;
  gafferName: string;
  currency: string;
  startingXiFee: number;
  substituteFee: number;
  trainingFee: number;
  homeKitColor: string;
  awayKitColor: string;
  squadStatus: string;
  appVersion: string;
  estYear: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  clubName: 'FC Sunday',
  gafferName: 'Gaffer',
  currency: '£',
  startingXiFee: 10,
  substituteFee: 5,
  trainingFee: 3,
  homeKitColor: '#2D6A4F',
  awayKitColor: '#FFFFFF',
  squadStatus: 'READY',
  appVersion: 'v1.0.4',
  estYear: '2026',
};

export function getSettings(): AppSettings {
  const data = localStorage.getItem('gaffer_settings');
  if (!data) {
    localStorage.setItem('gaffer_settings', JSON.stringify(DEFAULT_SETTINGS));
    return DEFAULT_SETTINGS;
  }
  return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem('gaffer_settings', JSON.stringify(settings));
  autoSyncToSupabase().catch(err => console.error('Supabase auto-sync failed:', err));
}

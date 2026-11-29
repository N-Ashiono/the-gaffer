import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Player, Fixture, LaundryState, AppSettings } from './seed';

// Retrieve central league database credentials configured by the host
export function getSupabaseCredentials() {
  const env = (import.meta as any).env || {};
  let envUrl = env.VITE_SUPABASE_URL;
  let envKey = env.VITE_SUPABASE_ANON_KEY;

  const isInvalid = (val: any) => {
    if (val === null || val === undefined) return true;
    const s = String(val).trim();
    return s === '' || s === 'undefined' || s === 'null';
  };

  if (isInvalid(envUrl)) {
    envUrl = 'https://fnovgykihhgfrfpofoth.supabase.co';
  } else {
    envUrl = String(envUrl).trim();
  }

  if (isInvalid(envKey)) {
    envKey = 'sb_publishable_LcPqL5dAqKnByG1rlFQ2lQ_IjLSXHNT';
  } else {
    envKey = String(envKey).trim();
  }

  // Robust fallback swap detection:
  // If the key looks like a URL (starts with http) and the URL looks like a key/token (doesn't start with http),
  // then the user has accidentally swapped them in their environment configuration. Auto-correct this!
  if (envKey.startsWith('http') && !envUrl.startsWith('http')) {
    const temp = envUrl;
    envUrl = envKey;
    envKey = temp;
  }

  // Force url to have https protocol if it looks like a hostname
  if (!envUrl.startsWith('http') && envUrl.includes('supabase.co')) {
    envUrl = `https://${envUrl}`;
  }

  return {
    url: envUrl,
    key: envKey,
    hasCredentials: !!envUrl && !!envKey && envUrl.startsWith('http')
  };
}

let supabaseInstance: SupabaseClient | null = null;
let cachedUrl = '';
let cachedKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, key, hasCredentials } = getSupabaseCredentials();
  
  if (!hasCredentials) {
    supabaseInstance = null;
    cachedUrl = '';
    cachedKey = '';
    return null;
  }

  if (supabaseInstance && url === cachedUrl && key === cachedKey) {
    return supabaseInstance;
  }

  try {
    supabaseInstance = createClient(url, key, {
      auth: {
        persistSession: false
      }
    });
    cachedUrl = url;
    cachedKey = key;
    return supabaseInstance;
  } catch (err) {
    console.error('Failed to create Supabase client:', err);
    return null;
  }
}

// Test Connection
export async function testSupabaseConnection(url: string, key: string): Promise<{ success: boolean; message: string }> {
  try {
    const client = createClient(url, key, {
      auth: { persistSession: false }
    });

    // Try a simple select or just verify metadata/response
    // We can do a dummy query on any table or just check if client structure is valid
    // Let's select from a system table or just check connection status
    const { data, error } = await client.from('players').select('id').limit(1);
    
    if (error && error.code !== 'PGRST116' && error.code !== '42P01') {
      // PGRST116 is empty results, 42P01 is table does not exist (but connection itself succeeded!)
      return { success: false, message: `Connection established, but database error: ${error.message}` };
    }
    
    if (error?.code === '42P01') {
      return { 
        success: true, 
        message: 'Successfully connected to Supabase! Note: Database tables are not created yet. Please run the SQL schema.' 
      };
    }

    return { success: true, message: 'Successfully connected to Supabase and verified tables!' };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Failed to connect. Please check URL and anon key.' };
  }
}

// Push local data to Supabase
export async function pushToSupabase(): Promise<{ success: boolean; message: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, message: 'Supabase is not configured.' };
  }

  try {
    // 1. Players
    const playersLocal = JSON.parse(localStorage.getItem('gaffer_players') || '[]');
    if (playersLocal.length > 0) {
      // Map local players to DB structure
      const dbPlayers = playersLocal.map((p: Player) => ({
        id: p.id,
        name: p.name,
        fees_balance: p.feesBalance,
        goals: p.goals,
        assists: p.assists,
        appearances: p.appearances,
        yellow_cards: p.yellowCards,
        red_cards: p.redCards
      }));

      const { error: pError } = await client.from('players').upsert(dbPlayers);
      if (pError) throw new Error(`Players sync failed: ${pError.message}`);
    }

    // 2. Fixtures
    const fixturesLocal = JSON.parse(localStorage.getItem('gaffer_fixtures') || '[]');
    if (fixturesLocal.length > 0) {
      const dbFixtures = fixturesLocal.map((f: Fixture) => ({
        id: f.id,
        opponent: f.opponent,
        date: f.date,
        home_or_away: f.homeOrAway,
        venue: f.venue,
        result: f.result || null,
        lineup: f.lineup || [],
        scorers: f.scorers || [],
        notes: f.notes || null
      }));

      const { error: fError } = await client.from('fixtures').upsert(dbFixtures);
      if (fError) throw new Error(`Fixtures sync failed: ${fError.message}`);
    }

    // 3. Laundry
    const laundryLocal = JSON.parse(localStorage.getItem('gaffer_laundry') || '{}');
    if (laundryLocal.currentIdx !== undefined) {
      const dbLaundry = {
        id: 'current_state',
        current_idx: laundryLocal.currentIdx,
        history: laundryLocal.history || []
      };

      const { error: lError } = await client.from('laundry').upsert(dbLaundry);
      if (lError) throw new Error(`Laundry sync failed: ${lError.message}`);
    }

    // 4. Settings
    const settingsLocal = JSON.parse(localStorage.getItem('gaffer_settings') || '{}');
    if (settingsLocal.clubName) {
      const dbSettings = {
        id: 'app_settings',
        club_name: settingsLocal.clubName,
        gaffer_name: settingsLocal.gafferName,
        currency: settingsLocal.currency,
        starting_xi_fee: settingsLocal.startingXiFee,
        substitute_fee: settingsLocal.substituteFee,
        training_fee: settingsLocal.trainingFee,
        home_kit_color: settingsLocal.homeKitColor,
        away_kit_color: settingsLocal.awayKitColor,
        squad_status: settingsLocal.squadStatus,
        app_version: settingsLocal.appVersion,
        est_year: settingsLocal.estYear
      };

      const { error: sError } = await client.from('settings').upsert(dbSettings);
      if (sError) throw new Error(`Settings sync failed: ${sError.message}`);
    }

    return { success: true, message: 'All local data pushed to Supabase successfully!' };
  } catch (err: any) {
    console.error(err);
    return { success: false, message: err?.message || 'Failed to push data.' };
  }
}

// Pull data from Supabase to Local
export async function pullFromSupabase(): Promise<{ success: boolean; message: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, message: 'Supabase is not configured.' };
  }

  try {
    // 1. Players
    const { data: dbPlayers, error: pError } = await client.from('players').select('*');
    if (pError) throw new Error(`Players pull failed: ${pError.message}`);
    
    if (dbPlayers && dbPlayers.length > 0) {
      const playersLocal: Player[] = dbPlayers.map((p: any) => ({
        id: p.id,
        name: p.name,
        feesBalance: Number(p.fees_balance),
        goals: p.goals,
        assists: p.assists,
        appearances: p.appearances,
        yellowCards: p.yellow_cards,
        redCards: p.red_cards
      }));
      localStorage.setItem('gaffer_players', JSON.stringify(playersLocal));
    }

    // 2. Fixtures
    const { data: dbFixtures, error: fError } = await client.from('fixtures').select('*');
    if (fError) throw new Error(`Fixtures pull failed: ${fError.message}`);

    if (dbFixtures && dbFixtures.length > 0) {
      const fixturesLocal: Fixture[] = dbFixtures.map((f: any) => ({
        id: f.id,
        opponent: f.opponent,
        date: f.date,
        homeOrAway: f.home_or_away,
        venue: f.venue,
        result: f.result || undefined,
        lineup: f.lineup || [],
        scorers: f.scorers || [],
        notes: f.notes || undefined
      }));
      // Sort fixtures by date just in case
      fixturesLocal.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      localStorage.setItem('gaffer_fixtures', JSON.stringify(fixturesLocal));
    }

    // 3. Laundry
    const { data: dbLaundry, error: lError } = await client.from('laundry').select('*').eq('id', 'current_state').maybeSingle();
    if (lError) throw new Error(`Laundry pull failed: ${lError.message}`);

    if (dbLaundry) {
      const laundryLocal: LaundryState = {
        currentIdx: dbLaundry.current_idx,
        history: dbLaundry.history || []
      };
      localStorage.setItem('gaffer_laundry', JSON.stringify(laundryLocal));
    }

    // 4. Settings
    const { data: dbSettings, error: sError } = await client.from('settings').select('*').eq('id', 'app_settings').maybeSingle();
    if (sError) throw new Error(`Settings pull failed: ${sError.message}`);

    if (dbSettings) {
      const settingsLocal: AppSettings = {
        clubName: dbSettings.club_name,
        gafferName: dbSettings.gaffer_name,
        currency: dbSettings.currency,
        startingXiFee: Number(dbSettings.starting_xi_fee),
        substituteFee: Number(dbSettings.substitute_fee),
        trainingFee: Number(dbSettings.training_fee),
        homeKitColor: dbSettings.home_kit_color,
        awayKitColor: dbSettings.away_kit_color,
        squadStatus: dbSettings.squad_status,
        appVersion: dbSettings.app_version,
        estYear: dbSettings.est_year
      };
      localStorage.setItem('gaffer_settings', JSON.stringify(settingsLocal));
    }

    // Notify app of changes
    window.dispatchEvent(new Event('gaffer_settings_updated'));
    window.dispatchEvent(new Event('gaffer_season_state_changed'));

    return { success: true, message: 'All data pulled from Supabase successfully!' };
  } catch (err: any) {
    console.error(err);
    return { success: false, message: err?.message || 'Failed to pull data.' };
  }
}

// Auto-sync function to call when local data changes (optional)
export async function autoSyncToSupabase(): Promise<void> {
  const isAutoSyncEnabled = localStorage.getItem('gaffer_supabase_autosync') === 'true';
  if (isAutoSyncEnabled) {
    await pushToSupabase();
  }
}

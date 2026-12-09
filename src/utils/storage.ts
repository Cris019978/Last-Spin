import { ActiveRunSave, PersistentRecords } from '../types/game';

const RECORDS_KEY = 'last_spin_records_v1';
const RUN_KEY = 'last_spin_active_run_v1';

const DEFAULT_RECORDS: PersistentRecords = {
  bestScore: 0,
  mostCasinosDestroyed: 0,
  totalRuns: 0,
  totalDeaths: 0,
};

export function loadRecords(): PersistentRecords {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return { ...DEFAULT_RECORDS };
    const parsed = JSON.parse(raw) as Partial<PersistentRecords>;
    return {
      bestScore: Number(parsed.bestScore) || 0,
      mostCasinosDestroyed: Number(parsed.mostCasinosDestroyed) || 0,
      totalRuns: Number(parsed.totalRuns) || 0,
      totalDeaths: Number(parsed.totalDeaths) || 0,
    };
  } catch {
    return { ...DEFAULT_RECORDS };
  }
}

export function saveRecords(records: PersistentRecords): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadActiveRun(): ActiveRunSave | null {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveRunSave;
    if (!parsed || typeof parsed.hp !== 'number' || parsed.hp <= 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveRun(run: ActiveRunSave): void {
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify(run));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearActiveRun(): void {
  try {
    localStorage.removeItem(RUN_KEY);
  } catch {
    // Ignore
  }
}

import { DEMO_DEFAULT_STATE } from '../data/demoData';
import type {
  AppSettings,
  ArogyaPersistedState,
  EmergencyContact,
  EmergencyEventLog,
  HealthReading,
  UserProfile,
} from '../types/health';

const STORAGE_KEY = 'arogya_spandhana_state_v1';

function cloneDemoState(): ArogyaPersistedState {
  return JSON.parse(JSON.stringify(DEMO_DEFAULT_STATE)) as ArogyaPersistedState;
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((item) => typeof item === 'string');
}

function sanitizeProfile(raw: unknown): UserProfile {
  const fallback = cloneDemoState().profile;
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;

  return {
    fullName: typeof obj.fullName === 'string' && obj.fullName.trim() ? obj.fullName : fallback.fullName,
    age: typeof obj.age === 'string' ? obj.age : fallback.age,
    dateOfBirth: typeof obj.dateOfBirth === 'string' ? obj.dateOfBirth : fallback.dateOfBirth,
    gender: typeof obj.gender === 'string' ? (obj.gender as UserProfile['gender']) : fallback.gender,
    bloodGroup: typeof obj.bloodGroup === 'string' ? (obj.bloodGroup as UserProfile['bloodGroup']) : fallback.bloodGroup,
    heightCm: typeof obj.heightCm === 'string' ? obj.heightCm : fallback.heightCm,
    currentWeightKg: typeof obj.currentWeightKg === 'string' ? obj.currentWeightKg : fallback.currentWeightKg,
    allergies: isStringArray(obj.allergies) ? obj.allergies : fallback.allergies,
    medications: isStringArray(obj.medications) ? obj.medications : fallback.medications,
    conditions: isStringArray(obj.conditions) ? obj.conditions : fallback.conditions,
    emergencyNotes: typeof obj.emergencyNotes === 'string' ? obj.emergencyNotes : fallback.emergencyNotes,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : fallback.updatedAt,
    isDemo: typeof obj.isDemo === 'boolean' ? obj.isDemo : false,
  };
}

function sanitizeReadings(raw: unknown): HealthReading[] {
  if (!Array.isArray(raw)) return cloneDemoState().readings;
  return raw.filter((item): item is HealthReading => {
    if (!item || typeof item !== 'object') return false;
    const r = item as Record<string, unknown>;
    return typeof r.id === 'string' && typeof r.recordedAt === 'string';
  });
}

function sanitizeContacts(raw: unknown): EmergencyContact[] {
  if (!Array.isArray(raw)) return cloneDemoState().contacts;
  return raw
    .filter((item): item is EmergencyContact => {
      if (!item || typeof item !== 'object') return false;
      const c = item as Record<string, unknown>;
      return (
        typeof c.id === 'string' &&
        typeof c.name === 'string' &&
        typeof c.phone === 'string'
      );
    })
    .map((c) => ({
      ...c,
      relationship: typeof c.relationship === 'string' ? c.relationship : 'Contact',
      email: typeof c.email === 'string' ? c.email : undefined,
      isPrimary: Boolean(c.isPrimary),
    }));
}

function sanitizeHistory(raw: unknown): EmergencyEventLog[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is EmergencyEventLog => {
    if (!item || typeof item !== 'object') return false;
    const h = item as Record<string, unknown>;
    return typeof h.id === 'string' && typeof h.timestamp === 'string' && typeof h.action === 'string';
  });
}

function sanitizeSettings(raw: unknown): AppSettings {
  const fallback = cloneDemoState().settings;
  if (!raw || typeof raw !== 'object') return fallback;
  const s = raw as Record<string, unknown>;
  return {
    useOpenStreetMapLive:
      typeof s.useOpenStreetMapLive === 'boolean' ? s.useOpenStreetMapLive : fallback.useOpenStreetMapLive,
    includeMedicalSummaryInSOS:
      typeof s.includeMedicalSummaryInSOS === 'boolean'
        ? s.includeMedicalSummaryInSOS
        : fallback.includeMedicalSummaryInSOS,
  };
}

export function loadPersistedState(): ArogyaPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = cloneDemoState();
      savePersistedState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return cloneDemoState();
    }
    return {
      profile: sanitizeProfile(parsed.profile),
      readings: sanitizeReadings(parsed.readings),
      contacts: sanitizeContacts(parsed.contacts),
      emergencyHistory: sanitizeHistory(parsed.emergencyHistory),
      settings: sanitizeSettings(parsed.settings),
    };
  } catch {
    return cloneDemoState();
  }
}

export function savePersistedState(state: ArogyaPersistedState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function resetToDemoState(): ArogyaPersistedState {
  const fresh = cloneDemoState();
  savePersistedState(fresh);
  return fresh;
}

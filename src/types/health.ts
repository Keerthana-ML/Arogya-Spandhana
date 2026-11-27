export type AppPage =
  | 'dashboard'
  | 'profile'
  | 'readings'
  | 'hospitals'
  | 'hospital-details'
  | 'sos'
  | 'contacts'
  | 'first-aid'
  | 'settings';

export type BloodGroup =
  | 'A+'
  | 'A-'
  | 'B+'
  | 'B-'
  | 'AB+'
  | 'AB-'
  | 'O+'
  | 'O-'
  | 'Unknown';

export type BloodSugarUnit = 'mg/dL' | 'mmol/L';

export type SugarContext = 'Fasting' | 'Random' | 'Post-Meal';

export type GenderOption = '' | 'Female' | 'Male' | 'Non-binary' | 'Prefer not to say';

export interface UserProfile {
  fullName: string;
  age: string;
  dateOfBirth: string;
  gender?: GenderOption;
  bloodGroup: BloodGroup;
  heightCm: string;
  currentWeightKg?: string;
  allergies: string[];
  medications: string[];
  conditions: string[];
  emergencyNotes: string;
  updatedAt: string;
  isDemo: boolean;
}

export interface HealthReading {
  id: string;
  recordedAt: string;
  systolic?: number;
  diastolic?: number;
  bloodSugar?: number;
  bloodSugarUnit: BloodSugarUnit;
  sugarContext?: SugarContext;
  weightKg?: number;
  note?: string;
  isDemo?: boolean;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  isPrimary: boolean;
  isDemo?: boolean;
}

export type FacilityType = 'Hospital' | 'Clinic' | 'Primary Health Centre' | 'Diagnostics';

export interface HospitalFacility {
  id: string;
  name: string;
  type: FacilityType;
  address: string;
  area: string;
  city: string;
  phone?: string;
  website?: string;
  timings?: string;
  wheelchair?: string;
  specialties: string[];
  facilities: string[];
  latitude: number;
  longitude: number;
  source: 'demo' | 'openstreetmap';
  sourceNote: string;
  lastFetchedAt?: string;
}

export interface EmergencyEventLog {
  id: string;
  timestamp: string;
  action: 'call-112' | 'sms-contact' | 'call-contact' | 'share-location';
  targetLabel: string;
  locationText?: string;
  note: string;
}

export interface AppSettings {
  useOpenStreetMapLive: boolean;
  includeMedicalSummaryInSOS: boolean;
}

export type LocationStatus = 'idle' | 'loading' | 'granted' | 'denied' | 'unavailable' | 'error';

export interface LocationState {
  status: LocationStatus;
  latitude?: number;
  longitude?: number;
  accuracyMeters?: number;
  updatedAt?: string;
  errorMessage?: string;
}

export interface FirstAidSource {
  organization: string;
  label: string;
  url: string;
}

export interface FirstAidGuide {
  id: string;
  title: string;
  category: 'Trauma' | 'Cardiac & Neuro' | 'Environmental' | 'Airway & Consciousness';
  urgency: 'Call 112 Immediately' | 'Seek Urgent Medical Care';
  keywords: string[];
  summary: string;
  seriousSigns: string[];
  whenToCall112: string[];
  steps: string[];
  doNotDo: string[];
  disclaimerNote: string;
  sources: FirstAidSource[];
}

export interface ArogyaPersistedState {
  profile: UserProfile;
  readings: HealthReading[];
  contacts: EmergencyContact[];
  emergencyHistory: EmergencyEventLog[];
  settings: AppSettings;
}

import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Save,
  UserRound,
} from 'lucide-react';
import {
  Card,
  DemoBadge,
  SafetyDisclaimerBanner,
  SectionHeader,
} from '../components/common/UIPrimitives';
import { TagListInput } from '../components/common/TagListInput';
import type { BloodGroup, GenderOption, UserProfile } from '../types/health';

const BLOOD_GROUPS: BloodGroup[] = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
  'Unknown',
];

const GENDER_OPTIONS: Array<{ value: GenderOption; label: string }> = [
  { value: '', label: 'Select gender (optional)' },
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Non-binary', label: 'Non-binary' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
];

interface ProfileFormState {
  fullName: string;
  age: string;
  dateOfBirth: string;
  gender: GenderOption;
  bloodGroup: BloodGroup;
  heightCm: string;
  currentWeightKg: string;
  conditions: string[];
  allergies: string[];
  medications: string[];
  emergencyNotes: string;
}

function toFormState(profile: UserProfile): ProfileFormState {
  return {
    fullName: profile.fullName,
    age: profile.age,
    dateOfBirth: profile.dateOfBirth,
    gender: profile.gender ?? '',
    bloodGroup: profile.bloodGroup,
    heightCm: profile.heightCm,
    currentWeightKg: profile.currentWeightKg ?? '',
    conditions: [...profile.conditions],
    allergies: [...profile.allergies],
    medications: [...profile.medications],
    emergencyNotes: profile.emergencyNotes,
  };
}

interface HealthProfilePageProps {
  profile: UserProfile;
  onSaveProfile: (profile: Omit<UserProfile, 'updatedAt' | 'isDemo'>) => boolean;
}

export function HealthProfilePage({ profile, onSaveProfile }: HealthProfilePageProps) {
  const [form, setForm] = useState<ProfileFormState>(() => toFormState(profile));
  const [errors, setErrors] = useState<string[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setForm(toFormState(profile));
  }, [profile]);

  const updateField = <K extends keyof ProfileFormState>(
    key: K,
    value: ProfileFormState[K]
  ) => {
    setSaveSuccess(false);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = (): string[] => {
    const issues: string[] = [];

    if (!form.fullName.trim()) {
      issues.push('Full name is required.');
    } else if (form.fullName.trim().length < 2) {
      issues.push('Full name must be at least 2 characters.');
    }

    const hasAge = form.age.trim() !== '';
    const hasDob = form.dateOfBirth.trim() !== '';
    if (!hasAge && !hasDob) {
      issues.push('Please provide either your Age or Date of Birth.');
    }

    if (hasAge) {
      const ageNum = Number(form.age);
      if (!Number.isFinite(ageNum) || !Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
        issues.push('Age must be a whole number between 0 and 120.');
      }
    }

    if (hasDob) {
      const dobDate = new Date(form.dateOfBirth);
      if (Number.isNaN(dobDate.getTime())) {
        issues.push('Date of birth is invalid.');
      } else if (dobDate > new Date()) {
        issues.push('Date of birth cannot be in the future.');
      }
    }

    if (form.heightCm.trim() !== '') {
      const h = Number(form.heightCm);
      if (!Number.isFinite(h) || h < 40 || h > 260) {
        issues.push('Height must be between 40 and 260 cm.');
      }
    }

    if (form.currentWeightKg.trim() !== '') {
      const w = Number(form.currentWeightKg);
      if (!Number.isFinite(w) || w < 1 || w > 350) {
        issues.push('Current weight must be between 1 and 350 kg.');
      }
    }

    return issues;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      setSaveSuccess(false);
      return;
    }

    const saved = onSaveProfile({
      fullName: form.fullName.trim(),
      age: form.age.trim(),
      dateOfBirth: form.dateOfBirth.trim(),
      gender: form.gender,
      bloodGroup: form.bloodGroup,
      heightCm: form.heightCm.trim(),
      currentWeightKg: form.currentWeightKg.trim(),
      conditions: form.conditions,
      allergies: form.allergies,
      medications: form.medications,
      emergencyNotes: form.emergencyNotes.trim(),
    });

    if (saved) {
      setErrors([]);
      setSaveSuccess(true);
    } else {
      setErrors(['Unable to save to browser localStorage. Check storage permissions.']);
      setSaveSuccess(false);
    }
  };

  const handleReset = () => {
    setForm(toFormState(profile));
    setErrors([]);
    setSaveSuccess(false);
  };

  const lastUpdatedText = (() => {
    const dt = new Date(profile.updatedAt);
    if (Number.isNaN(dt.getTime())) return 'Not recorded';
    return dt.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  })();

  return (
    <div className="space-y-5">
      <SafetyDisclaimerBanner compact />

      <SectionHeader
        title="My Health Profile"
        subtitle="Maintain essential personal and medical details stored locally on your device."
        action={profile.isDemo ? <DemoBadge label="Demo Profile" /> : undefined}
      />

      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">Please fix the following before saving:</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {saveSuccess && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
          <span>
            Health profile saved locally to this browser. Dashboard and emergency summary are now
            updated.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Basic Demographics & Measurements */}
        <Card>
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <UserRound className="h-5 w-5 text-teal-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Personal &amp; Physical Details
              </h2>
            </div>
            <span className="text-xs text-slate-500">Last saved: {lastUpdatedText}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="profile-name" className="block text-sm font-medium text-slate-800">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="e.g., Ananya Rao"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-dob" className="block text-sm font-medium text-slate-800">
                Date of Birth{' '}
                <span className="text-xs font-normal text-slate-500">(Required if Age blank)</span>
              </label>
              <input
                id="profile-dob"
                type="date"
                value={form.dateOfBirth}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => updateField('dateOfBirth', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-age" className="block text-sm font-medium text-slate-800">
                Age (years){' '}
                <span className="text-xs font-normal text-slate-500">(Required if DOB blank)</span>
              </label>
              <input
                id="profile-age"
                type="number"
                min={0}
                max={120}
                step={1}
                value={form.age}
                onChange={(e) => updateField('age', e.target.value)}
                placeholder="e.g., 34"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-gender" className="block text-sm font-medium text-slate-800">
                Gender <span className="text-xs font-normal text-slate-500">(Optional)</span>
              </label>
              <select
                id="profile-gender"
                value={form.gender}
                onChange={(e) => updateField('gender', e.target.value as GenderOption)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              >
                {GENDER_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-blood-group"
                className="block text-sm font-medium text-slate-800"
              >
                Blood Group
              </label>
              <select
                id="profile-blood-group"
                value={form.bloodGroup}
                onChange={(e) => updateField('bloodGroup', e.target.value as BloodGroup)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="profile-height" className="block text-sm font-medium text-slate-800">
                Height (cm) <span className="text-xs font-normal text-slate-500">(Optional)</span>
              </label>
              <input
                id="profile-height"
                type="number"
                min={40}
                max={260}
                step="0.1"
                value={form.heightCm}
                onChange={(e) => updateField('heightCm', e.target.value)}
                placeholder="e.g., 164"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-weight" className="block text-sm font-medium text-slate-800">
                Current Weight (kg){' '}
                <span className="text-xs font-normal text-slate-500">(Optional)</span>
              </label>
              <input
                id="profile-weight"
                type="number"
                min={1}
                max={350}
                step="0.1"
                value={form.currentWeightKg}
                onChange={(e) => updateField('currentWeightKg', e.target.value)}
                placeholder="e.g., 61.5"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>
          </div>
        </Card>

        {/* Medical History Lists */}
        <Card className="space-y-5">
          <h2 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
            Medical Conditions, Allergies &amp; Medications
          </h2>

          <TagListInput
            id="profile-conditions"
            label="Existing Medical Conditions"
            optional
            items={form.conditions}
            placeholder="e.g., Type 2 Diabetes, Mild Asthma"
            emptyText="No medical conditions added."
            badgeTone="teal"
            onChange={(items) => updateField('conditions', items)}
          />

          <TagListInput
            id="profile-allergies"
            label="Known Allergies"
            optional
            items={form.allergies}
            placeholder="e.g., Penicillin, Peanuts, Sulfa drugs"
            emptyText="No known allergies added."
            badgeTone="red"
            onChange={(items) => updateField('allergies', items)}
          />

          <TagListInput
            id="profile-medications"
            label="Current Medications"
            optional
            items={form.medications}
            placeholder="e.g., Metformin 500 mg (Evening)"
            emptyText="No current medications added."
            badgeTone="slate"
            onChange={(items) => updateField('medications', items)}
          />

          <div>
            <label htmlFor="profile-notes" className="block text-sm font-medium text-slate-800">
              Additional Medical &amp; Emergency Notes{' '}
              <span className="text-xs font-normal text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="profile-notes"
              rows={3}
              value={form.emergencyNotes}
              onChange={(e) => updateField('emergencyNotes', e.target.value)}
              placeholder="e.g., Carries inhaler, pacemaker details, language preferences..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
            />
          </div>
        </Card>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Unsaved Edits
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800"
          >
            <Save className="h-4 w-4" />
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}

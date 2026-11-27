import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Info,
  MapPin,
  PhoneCall,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Badge,
  Card,
  DemoBadge,
  SafetyDisclaimerBanner,
  SectionHeader,
} from '../components/common/UIPrimitives';
import type {
  AppSettings,
  ArogyaPersistedState,
  LocationState,
} from '../types/health';

interface SettingsPageProps {
  state: ArogyaPersistedState;
  location: LocationState;
  onUpdateSettings: (partial: Partial<AppSettings>) => boolean;
  onRequestLocation: () => void;
  onResetDemo: () => boolean;
}

export function SettingsPage({
  state,
  location,
  onUpdateSettings,
  onRequestLocation,
  onResetDemo,
}: SettingsPageProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const hasDemoData =
    state.profile.isDemo ||
    state.readings.some((r) => r.isDemo) ||
    state.contacts.some((c) => c.isDemo);

  const hasUserSavedData =
    !state.profile.isDemo ||
    state.readings.some((r) => !r.isDemo) ||
    state.contacts.some((c) => !c.isDemo) ||
    state.emergencyHistory.length > 0;

  const handleToggleMedicalSummary = (checked: boolean) => {
    const ok = onUpdateSettings({ includeMedicalSummaryInSOS: checked });
    if (ok) {
      setStatusMessage(
        checked
          ? 'Saved: Emergency messages will include your medical summary.'
          : 'Saved: Emergency messages will exclude your medical summary.'
      );
    }
  };

  const handleToggleOsmLive = (checked: boolean) => {
    const ok = onUpdateSettings({ useOpenStreetMapLive: checked });
    if (ok) {
      setStatusMessage(
        checked
          ? 'Saved: OpenStreetMap live facility search enabled when GPS is active.'
          : 'Saved: Automatic OpenStreetMap GPS lookup paused.'
      );
    }
  };

  const handleConfirmReset = () => {
    const ok = onResetDemo();
    setConfirmingReset(false);
    if (ok) {
      setStatusMessage(
        'Restored original demonstration dataset across Dashboard, Profile, Readings, Contacts, and Settings.'
      );
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Settings & About"
        subtitle="Manage SOS message preferences, location behavior, local demo data, and prototype disclosures."
        action={hasDemoData ? <DemoBadge label="Demo Items Active" /> : undefined}
      />

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* A. Emergency Message Preference */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <SlidersHorizontal className="h-5 w-5 text-teal-700" />
          <h2 className="text-base font-semibold text-slate-900">
            Emergency Message Preferences
          </h2>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <input
            type="checkbox"
            checked={state.settings.includeMedicalSummaryInSOS}
            onChange={(e) => handleToggleMedicalSummary(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          <div className="space-y-1 text-sm">
            <span className="font-semibold text-slate-900">
              Include medical summary in generated SOS messages
            </span>
            <p className="text-xs leading-relaxed text-slate-600">
              When enabled, SOS and Contact SMS drafts can include your saved{' '}
              <strong>blood group</strong>, <strong>medical conditions</strong>,{' '}
              <strong>allergies</strong>, and <strong>current medications</strong>. Nothing is
              ever sent automatically—you always review and confirm before sending.
            </p>
          </div>
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <input
            type="checkbox"
            checked={state.settings.useOpenStreetMapLive}
            onChange={(e) => handleToggleOsmLive(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          <div className="space-y-1 text-sm">
            <span className="font-semibold text-slate-900">
              Auto-search OpenStreetMap hospitals when GPS is enabled
            </span>
            <p className="text-xs leading-relaxed text-slate-600">
              Automatically queries public OpenStreetMap Overpass data around your GPS location
              when opening Hospital Finder or SOS. Manual area search remains available either way.
            </p>
          </div>
        </label>
      </Card>

      {/* B. Location Preference / Information */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-semibold text-slate-900">
              Location Permission &amp; Behavior
            </h2>
          </div>

          {location.status === 'granted' && <Badge variant="emerald">GPS Granted</Badge>}
          {location.status === 'loading' && <Badge variant="teal">Requesting…</Badge>}
          {location.status === 'idle' && <Badge variant="slate">Not Requested</Badge>}
          {location.status === 'denied' && <Badge variant="red">Permission Denied</Badge>}
          {(location.status === 'unavailable' || location.status === 'error') && (
            <Badge variant="amber">Unavailable</Badge>
          )}
        </div>

        <div className="space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <p>
            Arogya Spandhana requests GPS coordinates via your browser&apos;s Geolocation API only
            when you choose to enable location for hospital distances, nearby OpenStreetMap search,
            or sharing your emergency location link.
          </p>
          <p>
            Browser permissions are controlled by your browser/device settings—this web app cannot
            override a denied permission automatically. If blocked, re-enable Location access from
            your browser&apos;s address bar site settings.
          </p>
          {location.status === 'granted' &&
            typeof location.latitude === 'number' &&
            typeof location.longitude === 'number' && (
              <p className="font-mono text-xs text-slate-800">
                Current coordinates: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                {typeof location.accuracyMeters === 'number' &&
                  ` (±${location.accuracyMeters} m)`}
              </p>
            )}
          {location.errorMessage && (
            <p className="font-medium text-amber-800">{location.errorMessage}</p>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={onRequestLocation}
            disabled={location.status === 'loading'}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-700 bg-white px-4 py-2 text-sm font-semibold text-teal-800 transition hover:bg-teal-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${location.status === 'loading' ? 'animate-spin' : ''}`}
            />
            {location.status === 'granted' ? 'Refresh GPS Location' : 'Request Location Permission'}
          </button>
        </div>
      </Card>

      {/* C. Demo Data Management */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-semibold text-slate-900">
              Demo Data &amp; Local Storage
            </h2>
          </div>

          {hasUserSavedData ? (
            <Badge variant="teal">Custom Local Data Present</Badge>
          ) : (
            <DemoBadge label="Using Default Demo Dataset" />
          )}
        </div>

        <div className="space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <p>
            All profile details, health readings, emergency contacts, and preferences are stored
            locally in this browser&apos;s <code className="rounded bg-slate-100 px-1 py-0.5">localStorage</code>.
            Currently stored: <strong>{state.readings.length}</strong> health readings,{' '}
            <strong>{state.contacts.length}</strong> emergency contacts, and{' '}
            <strong>{state.emergencyHistory.length}</strong> local SOS action logs.
          </p>
          <p>
            {hasDemoData
              ? 'Demonstration records are currently present and labeled with Demo badges.'
              : 'Your profile, readings, and contacts contain locally entered data.'}
          </p>
        </div>

        {!confirmingReset ? (
          <div>
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-950 transition hover:bg-amber-100"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo Data
            </button>
          </div>
        ) : (
          <div
            role="alertdialog"
            aria-label="Confirm demo data reset"
            className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <div className="flex items-start gap-2.5 text-sm text-red-950">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-bold">Confirm Reset to Demo Data</p>
                <p className="mt-1 text-xs leading-relaxed text-red-900 sm:text-sm">
                  Resetting will erase your locally saved health profile edits, readings, emergency
                  contacts, SOS history, and preferences in this browser and restore the original
                  sample demonstration dataset. This cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 sm:text-sm"
              >
                Yes, Restore Demo Data
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* D. About Arogya Spandhana */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-semibold text-slate-900">
              About Arogya Spandhana
            </h2>
          </div>
          <Badge variant="slate">Version 0.1.0 • Prototype</Badge>
        </div>

        <p className="text-sm leading-relaxed text-slate-700">
          <strong>Arogya Spandhana</strong> is a mobile-first healthcare assistance and emergency
          coordination prototype designed to help individuals organize personal medical profiles,
          track basic readings, locate nearby facilities, view conservative offline first-aid
          precautions, and access India&apos;s 112 emergency number or trusted contacts rapidly.
        </p>

        <div className="grid gap-4 text-xs text-slate-600 sm:grid-cols-2 sm:text-sm">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <p className="font-semibold text-slate-900">Technologies Used</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>React 18, TypeScript, Vite &amp; Tailwind CSS</li>
              <li>Lucide React Icons &amp; Leaflet Maps</li>
              <li>Browser localStorage &amp; Geolocation API</li>
              <li>Native tel:, sms:, Clipboard &amp; Web Share APIs</li>
            </ul>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <p className="font-semibold text-slate-900">Data Sources &amp; Scope</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>Hospital discovery: OpenStreetMap (Overpass API &amp; Nominatim)</li>
              <li>Offline fallback: Clearly labeled demonstration dataset</li>
              <li>First aid: Conservative references (NHS, WHO, St John, Red Cross)</li>
              <li>No backend, ABHA integration, live bed tracking, or AI diagnosis</li>
            </ul>
          </div>
        </div>

        <SafetyDisclaimerBanner />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/70 p-3.5">
          <div className="flex items-center gap-2 text-xs text-slate-800 sm:text-sm">
            <ShieldAlert className="h-4 w-4 shrink-0 text-red-600" />
            <span>
              <strong>India Emergency Helpline:</strong> Call <strong>112</strong> directly in any
              medical or life-threatening emergency.
            </span>
          </div>
          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Call 112
          </a>
        </div>
      </Card>
    </div>
  );
}

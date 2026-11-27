import {
  Activity,
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  Building2,
  Droplets,
  HeartPulse,
  MapPin,
  PhoneCall,
  RefreshCw,
  Scale,
  Settings,
  ShieldAlert,
  UserRound,
  Users,
} from 'lucide-react';
import {
  Badge,
  Card,
  DemoBadge,
  SafetyDisclaimerBanner,
} from '../components/common/UIPrimitives';
import { buildOpenStreetMapLink } from '../utils/geo';
import type {
  AppPage,
  EmergencyContact,
  HealthReading,
  LocationState,
  UserProfile,
} from '../types/health';

interface DashboardPageProps {
  profile: UserProfile;
  readings: HealthReading[];
  contacts: EmergencyContact[];
  location: LocationState;
  onRequestLocation: () => void;
  onNavigate: (page: AppPage) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatShortDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function DashboardPage({
  profile,
  readings,
  contacts,
  location,
  onRequestLocation,
  onNavigate,
}: DashboardPageProps) {
  const sortedReadings = [...readings].sort(
    (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  );

  const latestBp = sortedReadings.find(
    (r) => typeof r.systolic === 'number' && typeof r.diastolic === 'number'
  );
  const latestSugar = sortedReadings.find((r) => typeof r.bloodSugar === 'number');
  const latestWeight = sortedReadings.find((r) => typeof r.weightKg === 'number');
  const primaryContact = contacts.find((c) => c.isPrimary) ?? contacts[0];

  const profileWeightIsNewer =
    Boolean(profile.currentWeightKg?.trim()) &&
    (!latestWeight ||
      new Date(profile.updatedAt).getTime() > new Date(latestWeight.recordedAt).getTime());

  const quickLinks: Array<{
    page: AppPage;
    title: string;
    description: string;
    meta: string;
    icon: typeof UserRound;
  }> = [
    {
      page: 'profile',
      title: 'Health Profile',
      description: 'Blood group, allergies, medications & notes',
      meta: profile.isDemo ? 'Demo profile' : 'Saved locally',
      icon: UserRound,
    },
    {
      page: 'readings',
      title: 'Health Readings',
      description: 'Log & review BP, blood sugar and weight',
      meta: `${readings.length} recorded`,
      icon: Activity,
    },
    {
      page: 'hospitals',
      title: 'Hospitals & Clinics',
      description: 'Find nearby care, contacts & directions',
      meta: 'Area search & map',
      icon: Building2,
    },
    {
      page: 'contacts',
      title: 'Emergency Contacts',
      description: 'Manage trusted family & doctor contacts',
      meta: `${contacts.length} saved`,
      icon: Users,
    },
    {
      page: 'first-aid',
      title: 'First Aid Guide',
      description: 'Offline precautions for urgent situations',
      meta: '10 offline guides',
      icon: BookOpenCheck,
    },
    {
      page: 'settings',
      title: 'Settings & About',
      description: 'SOS preferences, demo reset & prototype info',
      meta: 'Local device storage',
      icon: Settings,
    },
  ];

  return (
    <div className="space-y-5">
      <SafetyDisclaimerBanner />

      {/* Greeting Header Card */}
      <Card className="border-teal-100 bg-white">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium text-teal-700">{getGreeting()},</p>
              {profile.isDemo && <DemoBadge label="Demo Profile Active" />}
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {profile.fullName || 'Guest User'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Your personal health summary and quick emergency coordination hub.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2">
              <Droplets className="h-4 w-4 text-teal-700" />
              <div>
                <p className="text-[11px] font-medium text-teal-800 uppercase">Blood Group</p>
                <p className="text-base font-bold text-teal-950">{profile.bloodGroup || 'Unknown'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              View Profile
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Card>

      {/* Prominent Emergency SOS & Call 112 Card */}
      <section aria-label="Emergency actions">
        <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 shadow-xs sm:p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                <ShieldAlert className="h-3.5 w-3.5" />
                Immediate Emergency Access
              </div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Need urgent medical or emergency assistance?
              </h2>
              <p className="text-sm text-slate-700">
                Open the SOS screen to share your GPS location and alert{' '}
                {primaryContact ? (
                  <span className="font-semibold text-slate-900">
                    {primaryContact.name} ({primaryContact.relationship})
                  </span>
                ) : (
                  'your trusted contacts'
                )}
                , or call India&apos;s national emergency helpline directly.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row md:shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('sos')}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-red-700 active:bg-red-800"
              >
                <ShieldAlert className="h-5 w-5" />
                Open Emergency SOS
              </button>
              <a
                href="tel:112"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-red-300 bg-white px-5 py-3 text-sm font-bold text-red-700 transition hover:bg-red-50"
              >
                <PhoneCall className="h-4 w-4" />
                Call 112
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Health Metrics Grid */}
      <section aria-label="Latest health vitals" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Latest Health Snapshot
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('readings')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 sm:text-sm"
          >
            See Readings
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Blood Pressure */}
          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Blood Pressure
              </span>
              <HeartPulse className="h-4 w-4 text-teal-700" />
            </div>
            {latestBp ? (
              <>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {latestBp.systolic}/{latestBp.diastolic}{' '}
                  <span className="text-xs font-medium text-slate-500">mmHg</span>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500">
                    {formatShortDateTime(latestBp.recordedAt)}
                  </span>
                  {latestBp.isDemo && <Badge variant="amber">Demo</Badge>}
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No BP reading recorded yet.</p>
            )}
          </Card>

          {/* Blood Sugar */}
          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Blood Sugar
              </span>
              <Droplets className="h-4 w-4 text-teal-700" />
            </div>
            {latestSugar ? (
              <>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {latestSugar.bloodSugar}{' '}
                  <span className="text-xs font-medium text-slate-500">
                    {latestSugar.bloodSugarUnit}
                  </span>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {latestSugar.sugarContext && (
                    <Badge variant="teal">{latestSugar.sugarContext}</Badge>
                  )}
                  <span className="text-xs text-slate-500">
                    {formatShortDateTime(latestSugar.recordedAt)}
                  </span>
                  {latestSugar.isDemo && <Badge variant="amber">Demo</Badge>}
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No blood sugar reading yet.</p>
            )}
          </Card>

          {/* Weight */}
          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Weight
              </span>
              <Scale className="h-4 w-4 text-teal-700" />
            </div>
            {profileWeightIsNewer ? (
              <>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {profile.currentWeightKg}{' '}
                  <span className="text-xs font-medium text-slate-500">kg</span>
                </p>
                <p className="mt-2 text-xs text-slate-500">Updated in Health Profile</p>
              </>
            ) : latestWeight ? (
              <>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {latestWeight.weightKg}{' '}
                  <span className="text-xs font-medium text-slate-500">kg</span>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500">
                    {formatShortDateTime(latestWeight.recordedAt)}
                  </span>
                  {latestWeight.isDemo && <Badge variant="amber">Demo</Badge>}
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No weight recorded yet.</p>
            )}
          </Card>

          {/* Allergies Summary */}
          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Known Allergies
              </span>
              <AlertCircle className="h-4 w-4 text-amber-600" />
            </div>
            {profile.allergies.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {profile.allergies.map((allergy) => (
                  <Badge key={allergy} variant="red">
                    {allergy}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No allergies listed.</p>
            )}
            <p className="mt-2.5 text-xs text-slate-500">
              Included in emergency summary when enabled.
            </p>
          </Card>
        </div>
      </section>

      {/* Location Status + Recent Activity */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Location Status Card */}
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  location.status === 'granted'
                    ? 'bg-emerald-50 text-emerald-700'
                    : location.status === 'denied' || location.status === 'error'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-slate-900">Location Status</h2>
                  {location.status === 'granted' && (
                    <Badge variant="emerald">GPS Active</Badge>
                  )}
                  {location.status === 'loading' && (
                    <Badge variant="teal">Requesting Permission…</Badge>
                  )}
                  {location.status === 'idle' && <Badge variant="slate">Not Enabled</Badge>}
                  {location.status === 'denied' && <Badge variant="red">Permission Denied</Badge>}
                  {(location.status === 'unavailable' || location.status === 'error') && (
                    <Badge variant="amber">Unavailable</Badge>
                  )}
                </div>

                {location.status === 'granted' &&
                typeof location.latitude === 'number' &&
                typeof location.longitude === 'number' ? (
                  <div className="mt-1.5 space-y-1 text-xs text-slate-600 sm:text-sm">
                    <p>
                      Coordinates:{' '}
                      <span className="font-mono font-medium text-slate-900">
                        {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                      </span>
                      {typeof location.accuracyMeters === 'number' &&
                        ` (±${location.accuracyMeters} m)`}
                    </p>
                    <a
                      href={buildOpenStreetMapLink(location.latitude, location.longitude)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-teal-700 underline underline-offset-2 hover:text-teal-800"
                    >
                      View on OpenStreetMap
                    </a>
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-slate-600">
                    {location.errorMessage ||
                      'Enable browser GPS permission to compute hospital distances and share your emergency location.'}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRequestLocation}
              disabled={location.status === 'loading'}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${location.status === 'loading' ? 'animate-spin' : ''}`}
              />
              {location.status === 'granted'
                ? 'Refresh GPS Location'
                : location.status === 'loading'
                ? 'Locating…'
                : 'Enable Location'}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('hospitals')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Find Nearby Hospitals
            </button>
          </div>
        </Card>

        {/* Recent Health Readings / Activity */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">Recent Health Activity</h2>
            {sortedReadings.some((r) => r.isDemo) && <DemoBadge label="Demo Readings" />}
          </div>

          {sortedReadings.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No health readings logged yet. Open Health Readings to add your first entry.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {sortedReadings.slice(0, 3).map((reading) => (
                <li key={reading.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500">
                      {formatShortDateTime(reading.recordedAt)}
                    </span>
                    {reading.isDemo && <Badge variant="amber">Demo</Badge>}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-800">
                    {typeof reading.systolic === 'number' &&
                      typeof reading.diastolic === 'number' && (
                        <span>
                          <strong>BP:</strong> {reading.systolic}/{reading.diastolic} mmHg
                        </span>
                      )}
                    {typeof reading.bloodSugar === 'number' && (
                      <span>
                        <strong>Sugar:</strong> {reading.bloodSugar} {reading.bloodSugarUnit}
                        {reading.sugarContext ? ` (${reading.sugarContext})` : ''}
                      </span>
                    )}
                    {typeof reading.weightKg === 'number' && (
                      <span>
                        <strong>Weight:</strong> {reading.weightKg} kg
                      </span>
                    )}
                  </div>
                  {reading.note && (
                    <p className="mt-0.5 text-xs text-slate-500">{reading.note}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Quick Access Modules */}
      <section aria-label="Quick access modules" className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Quick Access</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => onNavigate(item.page)}
                className="group flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-teal-300 hover:bg-teal-50/30"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 transition group-hover:bg-teal-700 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                      {item.title}
                    </h3>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700" />
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">{item.description}</p>
                  <p className="mt-1.5 text-xs font-medium text-teal-700">{item.meta}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  Navigation,
  PhoneCall,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldAlert,
  Star,
  Users,
} from 'lucide-react';
import {
  Badge,
  Card,
  DemoBadge,
  EmptyState,
  SectionHeader,
} from '../components/common/UIPrimitives';
import {
  buildDirectionsLink,
  buildEmergencyMessage,
  buildOpenStreetMapLink,
  buildSmsHref,
  buildTelHref,
  calculateDistanceKm,
  formatDistanceKm,
  isValidPhoneNumber,
} from '../utils/geo';
import type {
  AppPage,
  AppSettings,
  EmergencyContact,
  EmergencyEventLog,
  HospitalFacility,
  LocationState,
  UserProfile,
} from '../types/health';

interface EmergencySosPageProps {
  profile: UserProfile;
  contacts: EmergencyContact[];
  settings: AppSettings;
  location: LocationState;
  hospitals: HospitalFacility[];
  hospitalMode: 'idle' | 'openstreetmap' | 'demo';
  hospitalLoading: boolean;
  hospitalError: string | null;
  onRequestLocation: () => void;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onLogEmergencyEvent: (entry: Omit<EmergencyEventLog, 'id' | 'timestamp'>) => void;
  onRetryHospitals: () => void;
  onSelectHospital: (hospital: HospitalFacility) => void;
  onNavigate: (page: AppPage) => void;
}

export function EmergencySosPage({
  profile,
  contacts,
  settings,
  location,
  hospitals,
  hospitalMode,
  hospitalLoading,
  hospitalError,
  onRequestLocation,
  onUpdateSettings,
  onLogEmergencyEvent,
  onRetryHospitals,
  onSelectHospital,
  onNavigate,
}: EmergencySosPageProps) {
  const hasGps =
    location.status === 'granted' &&
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number';

  const locationLink =
    hasGps && location.latitude !== undefined && location.longitude !== undefined
      ? buildOpenStreetMapLink(location.latitude, location.longitude)
      : undefined;

  const generatedMessage = useMemo(
    () =>
      buildEmergencyMessage({
        profile,
        includeMedicalSummary: settings.includeMedicalSummaryInSOS,
        locationLink,
      }),
    [profile, settings.includeMedicalSummaryInSOS, locationLink]
  );

  const [draftMessage, setDraftMessage] = useState(generatedMessage);
  const [isCustomEdited, setIsCustomEdited] = useState(false);
  const [copyStatus, setCopyStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [locationCopyStatus, setLocationCopyStatus] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isCustomEdited) {
      setDraftMessage(generatedMessage);
    }
  }, [generatedMessage, isCustomEdited]);

  const sortedContacts = useMemo(
    () =>
      [...contacts].sort((a, b) => {
        if (a.isPrimary === b.isPrimary) return a.name.localeCompare(b.name);
        return a.isPrimary ? -1 : 1;
      }),
    [contacts]
  );

  const primaryContact = sortedContacts.find((c) => c.isPrimary) ?? sortedContacts[0];
  const otherContacts = sortedContacts.filter((c) => c.id !== primaryContact?.id);
  const canWebShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const nearbyHospitals = useMemo(() => {
    if (!hasGps || location.latitude === undefined || location.longitude === undefined) {
      return [];
    }
    return hospitals
      .filter((h) => h.source === 'openstreetmap')
      .map((h) => ({
        hospital: h,
        distanceKm: calculateDistanceKm(
          location.latitude!,
          location.longitude!,
          h.latitude,
          h.longitude
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 4);
  }, [hasGps, hospitals, location.latitude, location.longitude]);

  const copyTextToClipboard = async (
    text: string,
    onResult: (res: { type: 'ok' | 'err'; text: string }) => void,
    successText: string
  ) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      onResult({
        type: 'err',
        text: 'Clipboard access is unavailable in this browser. Select and copy manually.',
      });
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      onResult({ type: 'ok', text: successText });
    } catch {
      onResult({
        type: 'err',
        text: 'Could not copy to clipboard. Please copy the text manually.',
      });
    }
  };

  const handleWebShare = async () => {
    if (!canWebShare) return;
    try {
      await navigator.share({
        title: 'Emergency Alert — Arogya Spandhana',
        text: draftMessage,
      });
      onLogEmergencyEvent({
        action: 'share-location',
        targetLabel: 'System Share Sheet',
        locationText: locationLink,
        note: 'Opened system share dialog with emergency message.',
      });
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        return;
      }
      setCopyStatus({
        type: 'err',
        text: 'Unable to open system share sheet. Use Copy Message or SMS instead.',
      });
    }
  };

  const handleResetMessage = () => {
    setIsCustomEdited(false);
    setDraftMessage(generatedMessage);
    setCopyStatus(null);
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Emergency / SOS"
        subtitle="Call India's 112 helpline, share your GPS location, and alert trusted contacts."
        action={<Badge variant="red">Emergency Screen</Badge>}
      />

      {/* Section 1: Emergency Call — 112 */}
      <section aria-label="Emergency Call 112">
        <div className="rounded-xl border-2 border-red-300 bg-red-50 p-4 shadow-xs sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-xs font-bold tracking-wide text-white uppercase">
                <ShieldAlert className="h-3.5 w-3.5" />
                Immediate Emergency Assistance
              </div>
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Call India&apos;s National Emergency Number: 112
              </h2>
              <p className="max-w-2xl text-sm text-slate-700">
                Tap below to open your phone dialer for <strong>112</strong>. This prototype does
                not dispatch ambulances or place calls automatically—you must confirm the call on
                your device.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row md:shrink-0 md:flex-col">
              <a
                href="tel:112"
                onClick={() =>
                  onLogEmergencyEvent({
                    action: 'call-112',
                    targetLabel: '112 Emergency Dialer',
                    locationText: locationLink,
                    note: 'Opened device dialer for 112.',
                  })
                }
                className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-xl bg-red-600 px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-red-700 active:bg-red-800"
              >
                <PhoneCall className="h-5 w-5" />
                Call 112 Now
              </a>

              {primaryContact && (
                <a
                  href={buildTelHref(primaryContact.phone)}
                  onClick={() =>
                    onLogEmergencyEvent({
                      action: 'call-contact',
                      targetLabel: primaryContact.name,
                      locationText: locationLink,
                      note: `Opened phone dialer for primary contact (${primaryContact.relationship}).`,
                    })
                  }
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-800 transition hover:bg-red-100/60"
                >
                  <PhoneCall className="h-4 w-4" />
                  Call {primaryContact.name} ({primaryContact.relationship})
                </a>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-white/80 px-3 py-2 text-xs text-slate-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>
              <strong>Prototype Notice:</strong> Emergency calls and SMS open your device&apos;s
              apps directly. Hospitals and contacts are never notified automatically in the
              background.
            </span>
          </div>
        </div>
      </section>

      {/* Section 2: My Location */}
      <section aria-label="My GPS Location">
        <Card className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-start gap-2.5">
              <MapPin
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  hasGps
                    ? 'text-emerald-700'
                    : location.status === 'denied' || location.status === 'error'
                    ? 'text-amber-600'
                    : 'text-slate-600'
                }`}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-slate-900">2. My Location (GPS)</h2>
                  {location.status === 'idle' && <Badge variant="slate">Location Not Enabled</Badge>}
                  {location.status === 'loading' && (
                    <Badge variant="teal">Requesting Permission…</Badge>
                  )}
                  {location.status === 'granted' && (
                    <Badge variant="emerald">Location Available</Badge>
                  )}
                  {location.status === 'denied' && <Badge variant="red">Permission Denied</Badge>}
                  {(location.status === 'unavailable' || location.status === 'error') && (
                    <Badge variant="amber">Location Unavailable</Badge>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Your real browser GPS coordinates are only included in alerts when permission is
                  granted.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setLocationCopyStatus(null);
                onRequestLocation();
              }}
              disabled={location.status === 'loading'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60 sm:text-sm"
            >
              <RefreshCw
                className={`h-4 w-4 ${location.status === 'loading' ? 'animate-spin' : ''}`}
              />
              {hasGps
                ? 'Refresh GPS'
                : location.status === 'loading'
                ? 'Locating…'
                : location.status === 'idle'
                ? 'Get My Location'
                : 'Retry Location'}
            </button>
          </div>

          {hasGps &&
          location.latitude !== undefined &&
          location.longitude !== undefined &&
          locationLink ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 text-sm">
              <div className="grid gap-2 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Coordinates</p>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900">
                    {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Accuracy</p>
                  <p className="mt-0.5 text-slate-800">
                    {typeof location.accuracyMeters === 'number'
                      ? `±${location.accuracyMeters} m`
                      : 'Not reported'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Updated</p>
                  <p className="mt-0.5 text-slate-800">
                    {location.updatedAt
                      ? new Date(location.updatedAt).toLocaleTimeString('en-IN', {
                          hour: 'numeric',
                          minute: '2-digit',
                          second: '2-digit',
                        })
                      : 'Just now'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={locationLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Location on Map
                </a>
                <button
                  type="button"
                  onClick={() =>
                    void copyTextToClipboard(
                      locationLink,
                      setLocationCopyStatus,
                      'Location link copied to clipboard.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Location Link
                </button>
              </div>

              {locationCopyStatus && (
                <p
                  role="status"
                  className={`text-xs font-medium ${
                    locationCopyStatus.type === 'ok' ? 'text-emerald-800' : 'text-red-700'
                  }`}
                >
                  {locationCopyStatus.text}
                </p>
              )}
            </div>
          ) : location.status === 'denied' ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 sm:text-sm">
              <p className="font-semibold">Location permission is blocked or denied.</p>
              <p className="mt-1">
                To share GPS coordinates, allow Location access for this site in your browser&apos;s
                address bar settings and tap <strong>Retry Location</strong>. You can still call{' '}
                <strong>112</strong>, edit and send your emergency message without GPS, or search
                hospitals manually.
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-600">
              {location.errorMessage ||
                'Location is currently not shared. Tap "Get My Location" to attach an OpenStreetMap link, or continue without GPS.'}
            </p>
          )}
        </Card>
      </section>

      {/* Section 3: Emergency Message */}
      <section aria-label="Emergency Message Generator">
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900">3. Emergency Message</h2>
                {profile.isDemo && <DemoBadge label="Uses Demo Profile" />}
                {isCustomEdited && <Badge variant="teal">Edited</Badge>}
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                Review or edit this message before opening SMS or your device share sheet.
              </p>
            </div>

            {isCustomEdited && (
              <button
                type="button"
                onClick={handleResetMessage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to Generated Message
              </button>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800">
            <input
              type="checkbox"
              checked={settings.includeMedicalSummaryInSOS}
              onChange={(e) => {
                onUpdateSettings({ includeMedicalSummaryInSOS: e.target.checked });
              }}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>
              Include saved medical info (blood group, conditions, allergies, medications)
            </span>
          </label>

          <div>
            <label htmlFor="sos-message-box" className="sr-only">
              Emergency Message Preview
            </label>
            <textarea
              id="sos-message-box"
              rows={7}
              value={draftMessage}
              onChange={(e) => {
                setIsCustomEdited(true);
                setDraftMessage(e.target.value);
                setCopyStatus(null);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            {primaryContact && (
              <a
                href={buildSmsHref(primaryContact.phone, draftMessage)}
                onClick={() =>
                  onLogEmergencyEvent({
                    action: 'sms-contact',
                    targetLabel: primaryContact.name,
                    locationText: locationLink,
                    note: 'Opened SMS composer for primary contact (user confirmation required).',
                  })
                }
                className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                <MessageSquare className="h-4 w-4" />
                Open SMS to {primaryContact.name}
              </a>
            )}

            {canWebShare && (
              <button
                type="button"
                onClick={() => void handleWebShare()}
                className="inline-flex items-center gap-2 rounded-lg border border-teal-700 bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-50"
              >
                <Share2 className="h-4 w-4" />
                Share Message
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                void copyTextToClipboard(
                  draftMessage,
                  setCopyStatus,
                  'Emergency message copied to clipboard.'
                )
              }
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Copy className="h-4 w-4" />
              Copy Message
            </button>
          </div>

          {copyStatus && (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                copyStatus.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              {copyStatus.type === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              )}
              <span>{copyStatus.text}</span>
            </div>
          )}

          <p className="text-xs text-slate-500">
            SMS and Share open your phone&apos;s messaging or share app—you must confirm and send
            there. Arogya Spandhana never claims messages were delivered automatically.
          </p>
        </Card>
      </section>

      {/* Section 4: Trusted Contacts */}
      <section aria-label="Trusted Contacts">
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">4. Trusted Contacts</h2>
              <p className="text-xs text-slate-600">
                Call or open a prefilled SMS for any saved contact.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('contacts')}
              className="text-xs font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-800 sm:text-sm"
            >
              Manage Contacts
            </button>
          </div>

          {sortedContacts.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No emergency contacts saved"
              description="Add at least one trusted family member, friend, or doctor to call or message quickly from SOS."
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('contacts')}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Add Emergency Contacts
                </button>
              }
            />
          ) : (
            <div className="space-y-3">
              {[primaryContact, ...otherContacts]
                .filter((c): c is EmergencyContact => Boolean(c))
                .map((contact) => (
                  <div
                    key={contact.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center ${
                      contact.isPrimary
                        ? 'border-teal-300 bg-teal-50/40'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 sm:text-base">
                          {contact.name}
                        </span>
                        <Badge variant="slate">{contact.relationship}</Badge>
                        {contact.isPrimary && (
                          <Badge variant="teal">
                            <Star className="h-3 w-3 fill-teal-700 text-teal-700" />
                            Primary
                          </Badge>
                        )}
                        {contact.isDemo && <DemoBadge label="Demo" />}
                      </div>
                      <p className="mt-1 font-mono text-xs text-slate-700 sm:text-sm">
                        {contact.phone}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={buildTelHref(contact.phone)}
                        onClick={() =>
                          onLogEmergencyEvent({
                            action: 'call-contact',
                            targetLabel: contact.name,
                            locationText: locationLink,
                            note: `Opened dialer for ${contact.name}.`,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 sm:text-sm"
                      >
                        <PhoneCall className="h-4 w-4" />
                        Call
                      </a>
                      <a
                        href={buildSmsHref(contact.phone, draftMessage)}
                        onClick={() =>
                          onLogEmergencyEvent({
                            action: 'sms-contact',
                            targetLabel: contact.name,
                            locationText: locationLink,
                            note: `Opened SMS composer for ${contact.name}.`,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700 bg-white px-3.5 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-50 sm:text-sm"
                      >
                        <MessageSquare className="h-4 w-4" />
                        SMS
                      </a>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </Card>
      </section>

      {/* Section 5: Nearby Hospitals */}
      <section aria-label="Nearby Hospitals">
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">5. Nearby Hospitals</h2>
              <p className="text-xs text-slate-600">
                OpenStreetMap directory results only—does not show live emergency bed or doctor
                availability.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('hospitals')}
              className="text-xs font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-800 sm:text-sm"
            >
              Open Full Hospital Finder
            </button>
          </div>

          {!hasGps ? (
            <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5 text-sm text-slate-700">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
                <p>
                  GPS location is unavailable. Enable GPS to load nearby OpenStreetMap hospitals, or
                  search manually by area/city in Hospital Finder.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onRequestLocation}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Enable GPS
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('hospitals')}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Search Manually
                </button>
              </div>
            </div>
          ) : hospitalLoading ? (
            <div className="flex items-center justify-center gap-2.5 py-6 text-sm text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin text-teal-700" />
              <span>Finding nearby hospitals from OpenStreetMap…</span>
            </div>
          ) : hospitalError ? (
            <div className="flex flex-col justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-900 sm:flex-row sm:items-center">
              <span>{hospitalError}</span>
              <button
                type="button"
                onClick={onRetryHospitals}
                className="shrink-0 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              >
                Retry
              </button>
            </div>
          ) : nearbyHospitals.length === 0 ? (
            <div className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 sm:flex-row sm:items-center">
              <span>
                {hospitalMode === 'openstreetmap'
                  ? 'No OpenStreetMap facilities found within 5 km of your GPS.'
                  : 'Tap Retry to fetch nearby OpenStreetMap facilities for your GPS.'}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onRetryHospitals}
                  className="rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  Refresh Nearby
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('hospitals')}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Open Finder
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {nearbyHospitals.map(({ hospital, distanceKm }) => {
                const validPhone = Boolean(hospital.phone && isValidPhoneNumber(hospital.phone));
                return (
                  <div
                    key={hospital.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{hospital.name}</h3>
                        <Badge variant="slate">{formatDistanceKm(distanceKm)}</Badge>
                      </div>
                      <p className="text-xs font-medium text-teal-800">{hospital.type}</p>
                      <p className="text-xs text-slate-600">
                        {hospital.address || 'Address: Not available'}
                      </p>
                      <p className="text-xs text-slate-600">
                        Phone: {hospital.phone || 'Not available'}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-2.5">
                      {validPhone && hospital.phone && (
                        <a
                          href={buildTelHref(hospital.phone)}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                        >
                          <PhoneCall className="h-3.5 w-3.5" />
                          Call Hospital
                        </a>
                      )}
                      <a
                        href={buildDirectionsLink(
                          hospital.latitude,
                          hospital.longitude,
                          location.latitude,
                          location.longitude
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-teal-700 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Directions
                      </a>
                      <button
                        type="button"
                        onClick={() => onSelectHospital(hospital)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}

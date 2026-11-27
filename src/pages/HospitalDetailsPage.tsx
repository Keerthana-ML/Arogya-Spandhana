import {
  Accessibility,
  ArrowLeft,
  Building2,
  Clock,
  ExternalLink,
  Globe,
  Info,
  MapPin,
  Phone,
  PhoneCall,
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
  buildTelHref,
  calculateDistanceKm,
  formatDistanceKm,
  isValidPhoneNumber,
  isValidWebsiteUrl,
} from '../utils/geo';
import type { HospitalFacility, LocationState } from '../types/health';

interface HospitalDetailsPageProps {
  hospital: HospitalFacility | null;
  location: LocationState;
  onBackToResults: () => void;
}

export function HospitalDetailsPage({
  hospital,
  location,
  onBackToResults,
}: HospitalDetailsPageProps) {
  if (!hospital) {
    return (
      <div className="space-y-5">
        <SectionHeader
          title="Hospital Details"
          subtitle="Select a hospital or clinic from the finder list to inspect its details."
        />
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="No facility selected"
          description="Return to Hospitals & Clinics to choose a hospital or clinic."
          action={
            <button
              type="button"
              onClick={onBackToResults}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Hospital Results
            </button>
          }
        />
      </div>
    );
  }

  const hasValidPhone = Boolean(hospital.phone && isValidPhoneNumber(hospital.phone));
  const hasValidWebsite = isValidWebsiteUrl(hospital.website);
  const hasGps =
    location.status === 'granted' &&
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number';

  const distanceKm =
    hasGps && location.latitude !== undefined && location.longitude !== undefined
      ? calculateDistanceKm(
          location.latitude,
          location.longitude,
          hospital.latitude,
          hospital.longitude
        )
      : undefined;

  return (
    <div className="space-y-5">
      <div>
        <button
          type="button"
          onClick={onBackToResults}
          className="mb-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Hospital Results
        </button>

        <SectionHeader
          title={hospital.name}
          subtitle={`${hospital.type}${
            typeof distanceKm === 'number' ? ` • ${formatDistanceKm(distanceKm)} from your GPS` : ''
          }`}
          action={
            hospital.source === 'demo' ? (
              <DemoBadge label="Demo Record" />
            ) : (
              <Badge variant="teal">OpenStreetMap</Badge>
            )
          }
        />
      </div>

      {/* Honest Data Notice */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 sm:text-sm"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>
          <strong>Data Notice:</strong> {hospital.sourceNote} Live bed availability, doctor
          schedules, and wait times are not provided. In an emergency, call{' '}
          <a href="tel:112" className="font-bold text-red-700 underline">
            112
          </a>
          .
        </p>
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-wrap gap-3">
        {hasValidPhone && hospital.phone && (
          <a
            href={buildTelHref(hospital.phone)}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800"
          >
            <PhoneCall className="h-4 w-4" />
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
          className="inline-flex items-center gap-2 rounded-lg border border-teal-700 bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-50"
        >
          <ExternalLink className="h-4 w-4" />
          Directions (Opens OpenStreetMap)
        </a>

        {hasValidWebsite && hospital.website && (
          <a
            href={hospital.website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Globe className="h-4 w-4" />
            Open Website
          </a>
        )}
      </div>

      {/* Structured Facility Details */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="border-b border-slate-100 pb-2.5 text-base font-semibold text-slate-900">
            Contact &amp; Location
          </h2>

          <dl className="space-y-3 text-sm">
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase">
                <MapPin className="h-3.5 w-3.5" />
                Address
              </dt>
              <dd className="mt-1 text-slate-800">
                {hospital.address || 'Not provided by source'}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase">
                <Phone className="h-3.5 w-3.5" />
                Phone Number
              </dt>
              <dd className="mt-1 font-mono text-slate-800">
                {hospital.phone || 'Not provided by source'}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase">
                <Globe className="h-3.5 w-3.5" />
                Website
              </dt>
              <dd className="mt-1 break-all text-slate-800">
                {hasValidWebsite && hospital.website ? (
                  <a
                    href={hospital.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-teal-700 underline underline-offset-2 hover:text-teal-800"
                  >
                    {hospital.website}
                  </a>
                ) : (
                  'Not provided by source'
                )}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase">
                <Clock className="h-3.5 w-3.5" />
                Opening Hours (Raw Source Tag)
              </dt>
              <dd className="mt-1 text-slate-800">
                {hospital.timings || 'Not provided by source'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Coordinates</dt>
              <dd className="mt-1 font-mono text-xs text-slate-700">
                {hospital.latitude.toFixed(6)}, {hospital.longitude.toFixed(6)}
                {typeof distanceKm === 'number' && ` (${formatDistanceKm(distanceKm)} away)`}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="space-y-4">
          <h2 className="border-b border-slate-100 pb-2.5 text-base font-semibold text-slate-900">
            Specialties, Facilities &amp; Source Metadata
          </h2>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">Specialties</p>
              {hospital.specialties.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {hospital.specialties.map((spec) => (
                    <Badge key={spec} variant="teal">
                      {spec}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-slate-600">Not provided by source</p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Facility Information
              </p>
              {hospital.facilities.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {hospital.facilities.map((fac) => (
                    <Badge key={fac} variant="slate">
                      {fac}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-slate-600">Not provided by source</p>
              )}
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase">
                <Accessibility className="h-3.5 w-3.5" />
                Accessibility Information
              </p>
              <p className="mt-1 text-slate-800">
                {hospital.wheelchair || 'Not provided by source'}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs text-slate-600">
              <p>
                <strong>Data Source:</strong>{' '}
                {hospital.source === 'openstreetmap'
                  ? 'OpenStreetMap (Overpass API)'
                  : 'Local Demonstration Dataset'}
              </p>
              <p className="mt-1">
                <strong>Last Fetched:</strong>{' '}
                {hospital.lastFetchedAt
                  ? new Date(hospital.lastFetchedAt).toLocaleString('en-IN')
                  : 'Static demonstration bundle'}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

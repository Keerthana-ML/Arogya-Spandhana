import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Building2,
  Clock,
  ExternalLink,
  Filter,
  Loader2,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  PhoneCall,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  Badge,
  Card,
  DemoBadge,
  EmptyState,
  SectionHeader,
} from '../components/common/UIPrimitives';
import { HospitalMap } from '../components/hospitals/HospitalMap';
import {
  buildDirectionsLink,
  buildTelHref,
  calculateDistanceKm,
  formatDistanceKm,
} from '../utils/geo';
import type { HospitalFacility, LocationState } from '../types/health';

export interface HospitalFinderPageProps {
  hospitals: HospitalFacility[];
  dataMode: 'idle' | 'openstreetmap' | 'demo';
  loading: boolean;
  error: string | null;
  areaLabel: string | null;
  fetchedAt: string | null;
  mapCenter?: { lat: number; lon: number };
  location: LocationState;
  onRequestLocation: () => void;
  onSearchAroundGps: (bypassCache?: boolean) => void;
  onSearchArea: (areaQuery: string) => void;
  onLoadDemoFallback: () => void;
  onSelectHospital: (hospital: HospitalFacility) => void;
}

export function HospitalFinderPage({
  hospitals,
  dataMode,
  loading,
  error,
  areaLabel,
  fetchedAt,
  mapCenter,
  location,
  onRequestLocation,
  onSearchAroundGps,
  onSearchArea,
  onLoadDemoFallback,
  onSelectHospital,
}: HospitalFinderPageProps) {
  const [areaQuery, setAreaQuery] = useState('');
  const [filterText, setFilterText] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [showMap, setShowMap] = useState(true);

  const hasGps =
    location.status === 'granted' &&
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number';

  const enrichedHospitals = useMemo(() => {
    const query = filterText.trim().toLowerCase();

    const withDistances = hospitals.map((h) => ({
      hospital: h,
      distanceKm:
        hasGps &&
        location.latitude !== undefined &&
        location.longitude !== undefined
          ? calculateDistanceKm(
              location.latitude,
              location.longitude,
              h.latitude,
              h.longitude
            )
          : undefined,
    }));

    const filtered = withDistances.filter(({ hospital }) => {
      if (typeFilter !== 'ALL' && hospital.type !== typeFilter) return false;
      if (!query) return true;
      const haystack = [
        hospital.name,
        hospital.type,
        hospital.address,
        hospital.area,
        hospital.city,
        ...hospital.specialties,
        ...hospital.facilities,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });

    if (hasGps) {
      filtered.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }

    return filtered;
  }, [hospitals, filterText, typeFilter, hasGps, location.latitude, location.longitude]);

  const handleAreaSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!areaQuery.trim()) return;
    onSearchArea(areaQuery.trim());
  };

  const handleRefresh = () => {
    if (areaLabel && dataMode === 'openstreetmap') {
      onSearchArea(areaLabel);
    } else if (hasGps) {
      onSearchAroundGps(true);
    } else if (areaQuery.trim()) {
      onSearchArea(areaQuery.trim());
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Hospitals & Clinics"
        subtitle="Discover nearby healthcare facilities via OpenStreetMap or browse the offline demonstration dataset."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {dataMode === 'openstreetmap' && <Badge variant="teal">Source: OpenStreetMap</Badge>}
            {dataMode === 'demo' && <DemoBadge label="Demo Fallback Dataset" />}
          </div>
        }
      />

      {/* Location Permission & Area Search Controls */}
      <Card className="space-y-4">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <MapPin
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                hasGps
                  ? 'text-emerald-700'
                  : location.status === 'denied' || location.status === 'error'
                  ? 'text-amber-600'
                  : 'text-slate-500'
              }`}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">Location Status:</span>
                {location.status === 'granted' && <Badge variant="emerald">GPS Granted</Badge>}
                {location.status === 'loading' && <Badge variant="teal">Locating…</Badge>}
                {location.status === 'idle' && <Badge variant="slate">Not Enabled</Badge>}
                {location.status === 'denied' && <Badge variant="red">Permission Denied</Badge>}
                {(location.status === 'unavailable' || location.status === 'error') && (
                  <Badge variant="amber">Unavailable</Badge>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {hasGps && location.latitude !== undefined && location.longitude !== undefined
                  ? `Using GPS coordinates ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(
                      4
                    )} to sort by distance.`
                  : location.errorMessage ||
                    'Enable GPS to find nearby OpenStreetMap facilities, or enter an area/city below.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRequestLocation}
              disabled={location.status === 'loading'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60 sm:text-sm"
            >
              <Navigation className="h-4 w-4" />
              {hasGps ? 'Refresh GPS' : 'Enable Location'}
            </button>

            {(hasGps || areaLabel) && (
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh Search
              </button>
            )}
          </div>
        </div>

        {/* Manual Area / City Search */}
        <form onSubmit={handleAreaSubmit} className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <label htmlFor="osm-area-search" className="block text-xs font-medium text-slate-700">
              Search Area / City in OpenStreetMap
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="osm-area-search"
                type="text"
                value={areaQuery}
                onChange={(e) => setAreaQuery(e.target.value)}
                placeholder="e.g., Indiranagar Bengaluru, Koramangala, Pune"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={loading || !areaQuery.trim()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-teal-700 bg-white px-4 py-2 text-sm font-semibold text-teal-800 transition hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Search className="h-4 w-4" />
              Search Area
            </button>
          </div>
        </form>

        {/* Filter within loaded results */}
        {hospitals.length > 0 && (
          <div className="grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-[1fr_auto_auto]">
            <div className="relative">
              <Filter className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                aria-label="Filter loaded facilities by name or specialty"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter results by hospital name, street, or specialty..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by facility type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="Hospital">Hospital</option>
              <option value="Clinic">Clinic</option>
              <option value="Primary Health Centre">Primary Health Centre</option>
              <option value="Diagnostics">Diagnostics</option>
            </select>

            <button
              type="button"
              onClick={() => setShowMap((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <MapIcon className="h-4 w-4 text-teal-700" />
              {showMap ? 'Hide Map' : 'Show Map'}
            </button>
          </div>
        )}
      </Card>

      {/* Data Transparency Banner */}
      {dataMode === 'openstreetmap' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-2.5 text-xs text-teal-950">
          <span>
            Showing real facility records from <strong>OpenStreetMap (Overpass API)</strong>
            {areaLabel ? ` near "${areaLabel}"` : ' near your GPS location'}. Missing fields are
            shown as &ldquo;Not available&rdquo;—no bed counts or live status are claimed.
          </span>
          {fetchedAt && (
            <span className="text-teal-800">
              Fetched:{' '}
              {new Date(fetchedAt).toLocaleTimeString('en-IN', {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>
      )}

      {dataMode === 'demo' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-950">
          <span>
            <strong>Demonstration Fallback Dataset:</strong> These sample records are fictional
            placeholders for offline/demo preview and are not verified hospitals.
          </span>
          {hasGps && (
            <button
              type="button"
              onClick={() => onSearchAroundGps(true)}
              className="font-semibold text-teal-800 underline underline-offset-2"
            >
              Switch to OpenStreetMap Live
            </button>
          )}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <Card className="flex items-center justify-center gap-3 py-10 text-sm text-slate-700">
          <Loader2 className="h-5 w-5 animate-spin text-teal-700" />
          <span>Querying OpenStreetMap for nearby hospitals and clinics…</span>
        </Card>
      )}

      {/* Error State */}
      {!loading && error && (
        <Card className="border-red-200 bg-red-50/70">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5 text-sm text-red-900">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-semibold">Could not load OpenStreetMap facilities</p>
                <p className="mt-0.5 text-red-800">{error}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleRefresh}
                className="rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              >
                Retry Search
              </button>
              <button
                type="button"
                onClick={onLoadDemoFallback}
                className="rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-50"
              >
                Use Demo Fallback
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Idle Prompt before first search */}
      {!loading && !error && dataMode === 'idle' && (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="Search Nearby Hospitals & Clinics"
          description="Grant GPS permission or search an area/city above to fetch nearby hospitals and clinics from OpenStreetMap, or preview the offline demonstration dataset."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={onRequestLocation}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
              >
                <Navigation className="h-4 w-4" />
                Enable GPS Location
              </button>
              <button
                type="button"
                onClick={onLoadDemoFallback}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Load Demo Dataset
              </button>
            </div>
          }
        />
      )}

      {/* Map + Results List */}
      {!loading && dataMode !== 'idle' && (
        <>
          {showMap && enrichedHospitals.length > 0 && (
            <HospitalMap
              hospitals={enrichedHospitals.map((e) => e.hospital)}
              location={location}
              centerOverride={mapCenter}
              onSelectHospital={onSelectHospital}
            />
          )}

          {enrichedHospitals.length === 0 ? (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="No matching facilities found"
              description="Try clearing your text filter, expanding your search to a nearby city/area, or switching datasets."
              action={
                filterText || typeFilter !== 'ALL' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterText('');
                      setTypeFilter('ALL');
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Clear Filters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Showing <strong>{enrichedHospitals.length}</strong>{' '}
                  {enrichedHospitals.length === 1 ? 'facility' : 'facilities'}
                  {hasGps ? ' (sorted nearest first)' : ''}
                </span>
                <span>Directions open in OpenStreetMap</span>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {enrichedHospitals.map(({ hospital, distanceKm }) => (
                  <Card key={hospital.id} className="flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <h2 className="text-base font-bold text-slate-900">
                            {hospital.name}
                          </h2>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant="teal">{hospital.type}</Badge>
                            {hospital.source === 'demo' && <DemoBadge label="Demo" />}
                            {typeof distanceKm === 'number' && (
                              <Badge variant="slate">{formatDistanceKm(distanceKm)} away</Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-700 sm:text-sm">
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                          <span>{hospital.address || 'Address: Not available'}</span>
                        </p>

                        <p className="flex items-center gap-2">
                          <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                          <span>
                            {hospital.phone ? hospital.phone : 'Phone: Not available'}
                          </span>
                        </p>

                        <p className="flex items-start gap-2">
                          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                          <span>
                            {hospital.timings
                              ? hospital.timings
                              : 'Opening hours: Not available'}
                          </span>
                        </p>
                      </div>

                      {hospital.facilities.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {hospital.facilities.slice(0, 4).map((fac) => (
                            <span
                              key={fac}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                            >
                              {fac}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => onSelectHospital(hospital)}
                        className="inline-flex flex-1 items-center justify-center rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 sm:text-sm"
                      >
                        Open Details
                      </button>

                      {hospital.phone && (
                        <a
                          href={buildTelHref(hospital.phone)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-teal-700 bg-white px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-50 sm:text-sm"
                        >
                          <PhoneCall className="h-4 w-4" />
                          Call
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
                        title="Opens OpenStreetMap directions in a new tab"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:text-sm"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Directions
                      </a>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

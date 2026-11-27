import type { FacilityType, HospitalFacility } from '../types/health';
import { isValidPhoneNumber, isValidWebsiteUrl } from '../utils/geo';

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements?: OverpassElement[];
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
}

export interface HospitalSearchResult {
  hospitals: HospitalFacility[];
  source: 'openstreetmap';
  fetchedAt: string;
  center: { lat: number; lon: number; label?: string };
}

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const SEARCH_CACHE = new Map<string, HospitalSearchResult>();

function inferFacilityType(tags: Record<string, string>): FacilityType {
  const amenity = (tags.amenity || '').toLowerCase();
  const healthcare = (tags.healthcare || '').toLowerCase();
  if (amenity === 'hospital' || healthcare === 'hospital') return 'Hospital';
  if (healthcare === 'centre') return 'Primary Health Centre';
  if (healthcare === 'laboratory') return 'Diagnostics';
  return 'Clinic';
}

function formatOsmAddress(tags: Record<string, string>): {
  address: string;
  area: string;
  city: string;
} {
  const area =
    tags['addr:suburb'] ||
    tags['addr:neighbourhood'] ||
    tags['addr:locality'] ||
    '';
  const city =
    tags['addr:city'] ||
    tags['addr:town'] ||
    tags['addr:village'] ||
    tags['addr:district'] ||
    '';

  if (tags['addr:full']) {
    return { address: tags['addr:full'].trim(), area, city };
  }

  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    area,
    city,
    tags['addr:state'],
    tags['addr:postcode'],
  ]
    .map((p) => p?.trim())
    .filter((p): p is string => Boolean(p));

  return {
    address: parts.join(', '),
    area,
    city,
  };
}

function parseSpecialties(tags: Record<string, string>): string[] {
  const raw = tags['healthcare:speciality'] || tags.speciality || '';
  if (!raw.trim()) return [];
  return raw
    .split(/[;,]/)
    .map((s) => s.trim().replace(/_/g, ' '))
    .filter(Boolean)
    .slice(0, 8);
}

function parseFacilityTags(tags: Record<string, string>): string[] {
  const items: string[] = [];
  if (tags.emergency === 'yes') {
    items.push('Emergency unit tagged in OSM');
  }
  if (tags.dispensing === 'yes') {
    items.push('Dispensing / Pharmacy');
  }
  if (tags.wheelchair === 'yes') {
    items.push('Wheelchair accessible');
  } else if (tags.wheelchair === 'limited') {
    items.push('Limited wheelchair access');
  }
  if (tags['operator:type']) {
    items.push(`Operator type: ${tags['operator:type']}`);
  } else if (tags.operator) {
    items.push(`Operator: ${tags.operator}`);
  }
  return items;
}

export function mapOverpassElementToHospital(
  el: OverpassElement,
  fetchedAt: string
): HospitalFacility | null {
  const tags = el.tags;
  if (!tags) return null;

  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (typeof lat !== 'number' || typeof lon !== 'number') return null;

  const name = (tags.name || tags['name:en'] || '').trim();
  if (!name) return null;

  const rawPhone = (tags.phone || tags['contact:phone'] || tags['phone:IN'] || '').trim();
  const validPhone = rawPhone && isValidPhoneNumber(rawPhone) ? rawPhone : undefined;

  const rawWebsite = (tags.website || tags['contact:website'] || tags.url || '').trim();
  const validWebsite = isValidWebsiteUrl(rawWebsite) ? rawWebsite : undefined;

  const { address, area, city } = formatOsmAddress(tags);

  return {
    id: `osm-${el.type}-${el.id}`,
    name,
    type: inferFacilityType(tags),
    address,
    area,
    city,
    phone: validPhone,
    website: validWebsite,
    timings: tags.opening_hours?.trim() || undefined,
    wheelchair: tags.wheelchair?.trim() || undefined,
    specialties: parseSpecialties(tags),
    facilities: parseFacilityTags(tags),
    latitude: lat,
    longitude: lon,
    source: 'openstreetmap',
    sourceNote: 'Data © OpenStreetMap contributors via Overpass API. Verify locally.',
    lastFetchedAt: fetchedAt,
  };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function geocodeAreaQuery(
  query: string
): Promise<{ lat: number; lon: number; displayName: string } | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const url = `${NOMINATIM_ENDPOINT}?format=jsonv2&limit=1&q=${encodeURIComponent(trimmed)}`;
  const res = await fetchWithTimeout(
    url,
    {
      method: 'GET',
      headers: { Accept: 'application/json' },
    },
    8000
  );

  if (res.status === 429) {
    throw new Error('Location search service is temporarily rate-limited. Try again shortly.');
  }
  if (!res.ok) {
    throw new Error(`Area lookup failed (HTTP ${res.status}).`);
  }

  const results = (await res.json()) as NominatimResult[];
  if (!Array.isArray(results) || results.length === 0) {
    return null;
  }

  const lat = Number(results[0].lat);
  const lon = Number(results[0].lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  return {
    lat,
    lon,
    displayName: results[0].display_name,
  };
}

export async function fetchNearbyOsmHospitals(params: {
  latitude: number;
  longitude: number;
  radiusMeters?: number;
  areaLabel?: string;
  bypassCache?: boolean;
}): Promise<HospitalSearchResult> {
  const radius = params.radiusMeters ?? 5000;
  const cacheKey = `${params.latitude.toFixed(3)},${params.longitude.toFixed(3)},${radius}`;

  if (!params.bypassCache && SEARCH_CACHE.has(cacheKey)) {
    return SEARCH_CACHE.get(cacheKey)!;
  }

  const query = `
[out:json][timeout:12];
(
  nwr["amenity"~"^(hospital|clinic|doctors)$"](around:${radius},${params.latitude},${params.longitude});
  nwr["healthcare"~"^(hospital|clinic|centre|doctor)$"](around:${radius},${params.latitude},${params.longitude});
);
out center 35;
`.trim();

  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            Accept: 'application/json',
          },
          body: `data=${encodeURIComponent(query)}`,
        },
        13000
      );

      if (res.status === 429) {
        lastError = new Error(
          'OpenStreetMap Overpass API rate limit reached. Please wait a moment and retry.'
        );
        continue;
      }
      if (!res.ok) {
        lastError = new Error(`OpenStreetMap query failed (HTTP ${res.status}).`);
        continue;
      }

      const data = (await res.json()) as OverpassResponse;
      const fetchedAt = new Date().toISOString();
      const deduped = new Map<string, HospitalFacility>();

      for (const el of data.elements ?? []) {
        const mapped = mapOverpassElementToHospital(el, fetchedAt);
        if (mapped && !deduped.has(mapped.id)) {
          deduped.set(mapped.id, mapped);
        }
      }

      const result: HospitalSearchResult = {
        hospitals: Array.from(deduped.values()),
        source: 'openstreetmap',
        fetchedAt,
        center: {
          lat: params.latitude,
          lon: params.longitude,
          label: params.areaLabel,
        },
      };

      SEARCH_CACHE.set(cacheKey, result);
      return result;
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        lastError = new Error('OpenStreetMap request timed out. Please retry.');
      } else {
        lastError =
          err instanceof Error
            ? err
            : new Error('Network error while contacting OpenStreetMap.');
      }
    }
  }

  throw lastError ?? new Error('Unable to load hospitals from OpenStreetMap.');
}

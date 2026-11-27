import type { UserProfile } from '../types/health';

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistanceKm(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

export function buildOpenStreetMapLink(lat: number, lon: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lon.toFixed(6)}#map=16/${lat.toFixed(6)}/${lon.toFixed(6)}`;
}

export function buildDirectionsLink(
  destLat: number,
  destLon: number,
  userLat?: number,
  userLon?: number
): string {
  if (typeof userLat === 'number' && typeof userLon === 'number') {
    return `https://www.openstreetmap.org/directions?from=${userLat.toFixed(6)}%2C${userLon.toFixed(
      6
    )}&to=${destLat.toFixed(6)}%2C${destLon.toFixed(6)}`;
  }
  return `https://www.openstreetmap.org/directions?to=${destLat.toFixed(6)}%2C${destLon.toFixed(
    6
  )}#map=16/${destLat.toFixed(6)}/${destLon.toFixed(6)}`;
}

export function isValidWebsiteUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizePhoneForUri(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function isValidPhoneNumber(phone: string): boolean {
  const trimmed = phone.trim();
  if (!trimmed || /[a-zA-Z]/.test(trimmed)) return false;
  const compact = trimmed.replace(/[\s\-().]/g, '');
  const digitsOnly = compact.replace(/\D/g, '');
  if (/^0+$/.test(digitsOnly)) return false;

  // International format (+country code + subscriber digits, 7-15 digits)
  if (compact.startsWith('+')) {
    return /^\+[1-9]\d{6,14}$/.test(compact);
  }
  // Indian mobile (10 digits starting 6-9), 0-prefixed Indian mobile/landline (10-12 digits), or domestic 8-12 digits
  return /^(?:[6-9]\d{9}|0\d{9,11}|\d{8,12})$/.test(compact);
}

export function normalizePhoneComparisonKey(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function buildTelHref(phone: string): string {
  return `tel:${sanitizePhoneForUri(phone)}`;
}

export function buildSmsHref(phone: string, message: string): string {
  const cleaned = sanitizePhoneForUri(phone);
  return `sms:${cleaned}?body=${encodeURIComponent(message)}`;
}

export function buildEmergencyMessage(params: {
  profile: UserProfile;
  includeMedicalSummary: boolean;
  locationLink?: string;
}): string {
  const { profile, includeMedicalSummary, locationLink } = params;
  const lines: string[] = ['EMERGENCY — I may need assistance.', ''];

  if (profile.fullName.trim()) {
    lines.push(`Name: ${profile.fullName.trim()}`);
  }

  if (includeMedicalSummary) {
    if (profile.bloodGroup && profile.bloodGroup !== 'Unknown') {
      lines.push(`Blood Group: ${profile.bloodGroup}`);
    }
    if (profile.conditions.length > 0) {
      lines.push(`Medical Conditions: ${profile.conditions.join(', ')}`);
    }
    if (profile.allergies.length > 0) {
      lines.push(`Allergies: ${profile.allergies.join(', ')}`);
    }
    if (profile.medications.length > 0) {
      lines.push(`Medications: ${profile.medications.join(', ')}`);
    }
  }

  if (locationLink) {
    lines.push(`Current Location: ${locationLink}`);
  } else {
    lines.push('Current Location: Not available (GPS not shared)');
  }

  lines.push('');
  lines.push('Please contact me or help me get emergency assistance.');
  return lines.join('\n');
}

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { HospitalFacility, LocationState } from '../../types/health';
import { calculateDistanceKm, formatDistanceKm } from '../../utils/geo';

interface HospitalMapProps {
  hospitals: HospitalFacility[];
  location: LocationState;
  centerOverride?: { lat: number; lon: number };
  onSelectHospital: (hospital: HospitalFacility) => void;
}

export function HospitalMap({
  hospitals,
  location,
  centerOverride,
  onSelectHospital,
}: HospitalMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectHospital);
  onSelectRef.current = onSelectHospital;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const defaultCenter: [number, number] =
      location.status === 'granted' &&
      typeof location.latitude === 'number' &&
      typeof location.longitude === 'number'
        ? [location.latitude, location.longitude]
        : centerOverride
        ? [centerOverride.lat, centerOverride.lon]
        : [12.9716, 77.5946];

    const map = L.map(containerRef.current, {
      center: defaultCenter,
      zoom: 13,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const boundsPoints: L.LatLngExpression[] = [];

    const hasUserLocation =
      location.status === 'granted' &&
      typeof location.latitude === 'number' &&
      typeof location.longitude === 'number';

    if (hasUserLocation && location.latitude !== undefined && location.longitude !== undefined) {
      const userPos: [number, number] = [location.latitude, location.longitude];
      boundsPoints.push(userPos);

      const userIcon = L.divIcon({
        className: '',
        html: '<div style="width:16px;height:16px;border-radius:9999px;background:#0284c7;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(2,132,199,0.28);"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      L.marker(userPos, { icon: userIcon })
        .bindPopup('Your Current GPS Location')
        .addTo(group);
    }

    for (const h of hospitals) {
      const pos: [number, number] = [h.latitude, h.longitude];
      boundsPoints.push(pos);

      const pinColor = h.source === 'demo' ? '#b45309' : '#0f766e';
      const facilityIcon = L.divIcon({
        className: '',
        html: `<div style="width:26px;height:26px;border-radius:9999px;background:${pinColor};color:#ffffff;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(15,23,42,0.35);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;">+</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });

      const popupEl = document.createElement('div');
      popupEl.className = 'space-y-1.5 text-xs';

      const titleEl = document.createElement('p');
      titleEl.className = 'font-bold text-slate-900 m-0';
      titleEl.textContent = h.name;
      popupEl.appendChild(titleEl);

      const metaEl = document.createElement('p');
      metaEl.className = 'text-slate-600 m-0';
      const distText =
        hasUserLocation &&
        location.latitude !== undefined &&
        location.longitude !== undefined
          ? ` • ${formatDistanceKm(
              calculateDistanceKm(location.latitude, location.longitude, h.latitude, h.longitude)
            )}`
          : '';
      metaEl.textContent = `${h.type}${distText}`;
      popupEl.appendChild(metaEl);

      const btnEl = document.createElement('button');
      btnEl.type = 'button';
      btnEl.className =
        'mt-1 inline-block rounded bg-teal-700 px-2.5 py-1 text-[11px] font-semibold text-white';
      btnEl.textContent = 'View Details';
      btnEl.addEventListener('click', () => {
        onSelectRef.current(h);
      });
      popupEl.appendChild(btnEl);

      L.marker(pos, { icon: facilityIcon }).bindPopup(popupEl).addTo(group);
    }

    if (boundsPoints.length > 1) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [32, 32], maxZoom: 15 });
    } else if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], 14);
    } else if (centerOverride) {
      map.setView([centerOverride.lat, centerOverride.lon], 13);
    }
  }, [hospitals, location, centerOverride]);

  return (
    <div className="relative z-0 isolate overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      <div ref={containerRef} className="h-72 w-full sm:h-80" aria-label="Hospital locations map" />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-500">
        <span>Map tiles &copy; OpenStreetMap contributors</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-teal-700" />
            OSM Facility
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-600" />
            Your GPS
          </span>
        </div>
      </div>
    </div>
  );
}

import { useSyncExternalStore } from 'react';

export interface Loc { label: string; lat: number; lng: number }
const KEY = 'carex-loc-v1', RECENT = 'carex-loc-recent-v1';
const read = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? d; } catch { return d; } };
let loc: Loc | null = read<Loc | null>(KEY, null);
const subs = new Set<() => void>();
export const useLoc = () => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => loc);
export const getLoc = () => loc;
export const recentLocs = () => read<Loc[]>(RECENT, []);
export function setLoc(l: Loc | null) {
  loc = l;
  try {
    if (l) { localStorage.setItem(KEY, JSON.stringify(l)); localStorage.setItem(RECENT, JSON.stringify([l, ...recentLocs().filter((x) => x.label !== l.label)].slice(0, 4))); }
    else localStorage.removeItem(KEY);
  } catch { /* storage blocked */ }
  subs.forEach((f) => f());
}

// Geocoding via OpenStreetMap Nominatim (free, low volume). TODO: move to a paid geocoder (Google/Mapbox/Ola) before scale.
export async function searchPlaces(q: string): Promise<Loc[]> {
  const u = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=in&viewbox=76.8,28.95,77.6,28.3&q=${encodeURIComponent(q)}`;
  const r = await fetch(u, { headers: { 'Accept-Language': 'en' } });
  if (!r.ok) throw new Error('search');
  return (await r.json()).map((x: { display_name: string; lat: string; lon: string }) => ({ label: x.display_name.split(',').slice(0, 4).join(','), lat: +x.lat, lng: +x.lon }));
}
export async function reversePlace(lat: number, lng: number): Promise<string> {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=17`, { headers: { 'Accept-Language': 'en' } });
    const d = await r.json();
    return String(d.display_name ?? '').split(',').slice(0, 4).join(',') || `Live location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  } catch { return `Live location (${lat.toFixed(4)}, ${lng.toFixed(4)})`; }
}
export function currentPosition(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Live location is not available on this device.'));
    navigator.geolocation.getCurrentPosition((p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => reject(new Error('Could not get your location. Allow location access, or type your address.')), { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
  });
}

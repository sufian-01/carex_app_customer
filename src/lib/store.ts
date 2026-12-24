import { useSyncExternalStore } from 'react';

export type BStatus = 'searching' | 'accepted' | 'confirmed' | 'started' | 'completed' | 'cancelled';
export interface Booking {
  id: string; providerId: string; providerName: string; service: string; hours: number; price: number; fee: number; total: number;
  address: string; when: 'now' | 'later'; note: string; status: BStatus; payMode: 'online' | 'cash' | null; otp: string; rating?: number; createdAt: number;
}
export interface State { loggedIn: boolean; phone: string; email: string; name: string; photo: string; address: string; bookings: Booking[] }

// Mock persistence in localStorage. TODO: replace with backend session + API.
const KEY = 'carex-customer-v1';
const initial: State = { loggedIn: false, phone: '', email: '', name: '', photo: '', address: '', bookings: [] };
function load(): State { try { const r = localStorage.getItem(KEY); return r ? { ...initial, ...JSON.parse(r) } : initial; } catch { return initial; } }

let state: State = load();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function setState(p: Partial<State>) {
  state = { ...state, ...p };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* blocked */ }
  emit();
}
export function addBooking(b: Booking) { setState({ bookings: [b, ...state.bookings] }); }
export function updateBooking(id: string, p: Partial<Booking>) { setState({ bookings: state.bookings.map((b) => (b.id === id ? { ...b, ...p } : b)) }); }
export function reset() { state = initial; try { localStorage.removeItem(KEY); } catch { /* ignore */ } emit(); }
export function useStore(): State {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => state);
}

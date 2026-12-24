// MOCK catalog. TODO: replace with GET /v1/customer/services?lat&lng and /v1/customer/providers.
export interface Service { id: string; name: string; blurb: string }
export interface Provider {
  id: string; name: string; service: string[]; rate: number; rating: number; reviews: number; years: number;
  jobs: number; km: number; area: string; langs: string; about: string; review: string;
}

export const SERVICES: Service[] = [
  { id: 'hospital', name: 'Hospital companion', blurb: 'Escort, queues, tests, pharmacy' },
  { id: 'elder', name: 'Elder care at home', blurb: 'Day or night attendant' },
  { id: 'post-surgery', name: 'Post-surgery support', blurb: 'Recovery and dressing help' },
  { id: 'companion', name: 'Daily companionship', blurb: 'Walks, talk, errands' }
];

export const PROVIDERS: Provider[] = [
  { id: 'aisha', name: 'Aisha Khan', service: ['hospital', 'elder'], rate: 350, rating: 4.9, reviews: 128, years: 6, jobs: 340, km: 1.2, area: 'AIIMS, Safdarjung', langs: 'Hindi, Urdu, English', about: 'Trained nursing assistant. Comfortable with wheelchair support, hospital paperwork and elderly patients with dementia.', review: '“Took my father for his dialysis every week. Patient and punctual.” — Imran, Okhla' },
  { id: 'rahul', name: 'Rahul Sharma', service: ['hospital', 'companion'], rate: 300, rating: 4.7, reviews: 86, years: 4, jobs: 190, km: 2.0, area: 'Holy Family', langs: 'Hindi, English', about: 'Reliable companion for OPD visits, tests and medicine pickups.', review: '“Very respectful with my mother. Always updates us.” — Sana, Jamia Nagar' },
  { id: 'meena', name: 'Meena Devi', service: ['elder', 'post-surgery', 'hospital'], rate: 280, rating: 4.8, reviews: 203, years: 9, jobs: 520, km: 2.6, area: 'Fortis Escorts', langs: 'Hindi', about: 'Nine years of home nursing support, including post-surgery recovery.', review: '“Like family to my grandmother.” — Rohit, Okhla' },
  { id: 'farah', name: 'Farah Ali', service: ['companion', 'elder'], rate: 320, rating: 4.6, reviews: 41, years: 3, jobs: 88, km: 3.1, area: 'Max Saket', langs: 'Hindi, Urdu, English', about: 'Warm, patient companion for daily routines and conversation.', review: '“My father looks forward to her visits.” — Zoya, Shaheen Bagh' },
  { id: 'neeraj', name: 'Neeraj Kumar', service: ['post-surgery', 'hospital'], rate: 360, rating: 4.7, reviews: 64, years: 5, jobs: 140, km: 3.8, area: 'Apollo Sarita Vihar', langs: 'Hindi, English', about: 'Physio-assistant background. Helps with mobility and recovery routines.', review: '“Great after my mother’s knee surgery.” — Anita, Kalkaji' }
];

export const FEE = 30;
export const rupee = (n: number) => '₹' + n.toLocaleString('en-IN');
export const initials = (n: string) => n.split(' ').map((x) => x[0]).slice(0, 2).join('');

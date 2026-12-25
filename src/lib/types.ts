export interface Service { id: number; slug: string; name: string; description: string; suggested_rate_paise: number; min_hours: number; providers_online: number }
export interface Availability { serviceable: boolean; zone: string | null; services: Service[] }
export interface ProviderCard { id: string; name: string; photo_url: string | null; rating: number; rating_count: number; years_exp: number; jobs_done: number; languages: string; bio: string; distance_km: number; rate_paise: number }
export interface ProviderDetail extends ProviderCard { reviews: { rating: number; text: string; created_at: string }[] }
export interface Party { id: string; name: string; photo_url: string | null; rating: number | null; phone: string | null }
export interface Booking {
  id: string; status: 'requested' | 'accepted' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_provider';
  service_slug: string; service_name: string; hours: number; scheduled_at: string | null; address_line: string; lat: number; lng: number;
  price_paise: number; fee_paise: number; total_paise: number; pay_mode: 'online' | 'cash' | null; cash_lock_paise: number; note: string;
  start_code: string | null; provider: Party | null; can_review: boolean; created_at: string;
}
export interface PublicConfig { platform_fee_paise: number; cash_lock_paise: number; online_payments: boolean; offer_ttl_sec: number; free_cancel_sec: number }

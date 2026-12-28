import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar, Loading } from '../components';
import { api } from '../lib/api';
import { rupees } from '../lib/format';
import { useQuery } from '../lib/hooks';
import { useLoc } from '../lib/loc';
import { Availability, ProviderCard } from '../lib/types';

type Sort = 'nearest' | 'rating' | 'price';

export default function Providers() {
  const { service = '' } = useParams();
  const nav = useNavigate();
  const loc = useLoc()!;
  const [sort, setSort] = useState<Sort>('nearest');
  const names = useQuery(() => api<Availability>(`/catalog/services?lat=${loc.lat}&lng=${loc.lng}`), [loc.lat, loc.lng]);
  const title = names.data?.services.find((s) => s.slug === service)?.name ?? service.replace('-', ' ');
  const q = useQuery(() => api<ProviderCard[]>(`/customer/providers?service=${service}&lat=${loc.lat}&lng=${loc.lng}&sort=${sort}`), [service, loc.lat, loc.lng, sort], 15000);

  return (
    <main className="scr">
      <button className="btn sm" onClick={() => nav('/')} aria-label="Back">‹ Back</button>
      <h1>{title}</h1>
      <Link to={`/book/auto?service=${service}`} className="card hi" style={{ display: 'block' }}>
        <b>Need someone right now?</b><div className="mt">We alert the nearest verified providers at once.</div>
        <span className="btn p" style={{ minHeight: 44, marginTop: 10 }}>Auto-match me</span>
      </Link>
      <div className="chips" role="group" aria-label="Sort">
        {([['nearest', 'Nearest'], ['rating', 'Top rated'], ['price', 'Lowest price']] as [Sort, string][]).map(([k, l]) => (
          <button key={k} className={'chip' + (sort === k ? ' on' : '')} aria-pressed={sort === k} onClick={() => setSort(k)}>{l}</button>))}
      </div>
      {q.loading && !q.data && <Loading />}
      {q.error && !q.data && <div className="banner" role="alert">{q.error.message}</div>}
      {q.data?.length === 0 && <div className="card dash mt" style={{ textAlign: 'center' }}>No providers are online near you right now. Try auto-match, or check back soon.</div>}
      {q.data?.map((p) => (
        <Link key={p.id} to={`/provider/${p.id}?service=${service}`} className="card" style={{ display: 'flex', gap: 12 }}>
          <Avatar name={p.name} src={p.photo_url} />
          <div className="flex1" style={{ minWidth: 0 }}>
            <div className="row"><b>{p.name}</b><b style={{ color: 'var(--pri-h)' }}>{rupees(p.rate_paise)}/hr</b></div>
            <div className="mt">Verified · {p.rating_count ? `${p.rating} ★ (${p.rating_count})` : 'New'} · {p.years_exp} yrs</div>
            <div className="mt">{p.distance_km} km away{p.languages ? ` · ${p.languages}` : ''}</div>
          </div>
        </Link>
      ))}
    </main>
  );
}

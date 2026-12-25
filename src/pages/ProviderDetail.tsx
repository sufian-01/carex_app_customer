import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Avatar, Loading } from '../components';
import { api } from '../lib/api';
import { rupees } from '../lib/format';
import { useQuery } from '../lib/hooks';
import { useLoc } from '../lib/loc';
import { ProviderDetail as PD } from '../lib/types';

export default function ProviderDetail() {
  const { id } = useParams();
  const [qs] = useSearchParams();
  const service = qs.get('service') ?? '';
  const nav = useNavigate();
  const loc = useLoc()!;
  const q = useQuery(() => api<PD>(`/customer/providers/${id}?service=${service}&lat=${loc.lat}&lng=${loc.lng}`), [id, service]);

  if (q.loading && !q.data) return <main className="scr"><Loading /></main>;
  if (!q.data) return <main className="scr"><button className="btn sm" onClick={() => nav(-1)}>‹ Back</button><div className="banner" role="alert">{q.error?.message ?? 'Provider not found'}</div></main>;
  const p = q.data;
  return (<>
    <main className="scr">
      <button className="btn sm" onClick={() => nav(-1)} aria-label="Back">‹ Back</button>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <Avatar name={p.name} src={p.photo_url} size={72} />
        <div><h1>{p.name}</h1><div style={{ color: 'var(--ok)', fontSize: 13, fontWeight: 600 }}>Verified by CareX</div><div className="mt">{p.distance_km} km away{p.languages ? ` · ${p.languages}` : ''}</div></div>
      </div>
      <div className="grid2" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))', textAlign: 'center' }}>
        <div className="card" style={{ padding: 10 }}><b>{p.rating_count ? `${p.rating} ★` : 'New'}</b><div className="mt">{p.rating_count} reviews</div></div>
        <div className="card" style={{ padding: 10 }}><b>{p.years_exp} yrs</b><div className="mt">experience</div></div>
        <div className="card" style={{ padding: 10 }}><b>{p.jobs_done}</b><div className="mt">jobs done</div></div>
      </div>
      {p.bio && <div className="card"><b>About</b><div className="tx2" style={{ marginTop: 4 }}>{p.bio}</div></div>}
      {p.reviews.length > 0 && <div className="card"><b>Recent reviews</b>{p.reviews.map((r, i) => <div key={i} className="tx2" style={{ marginTop: 6 }}>{'★'.repeat(r.rating)} {r.text && `“${r.text}”`}</div>)}</div>}
    </main>
    <div style={{ padding: '14px 20px 20px', borderTop: '1px solid var(--bd)', background: 'var(--s1)', display: 'flex', alignItems: 'center', gap: 14 }}>
      <div><div className="mt">From</div><b style={{ fontSize: 18 }}>{rupees(p.rate_paise)}/hr</b></div>
      <Link to={`/book/${p.id}?service=${service}`} className="btn p flex1">Request booking</Link>
    </div>
  </>);
}

import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PROVIDERS, initials, rupee } from '../lib/data';

export default function ProviderDetail() {
  const { id } = useParams();
  const [q] = useSearchParams();
  const nav = useNavigate();
  const p = PROVIDERS.find((x) => x.id === id);
  if (!p) return <Navigate to="/" replace />;
  const service = q.get('service') ?? p.service[0];

  return (<>
    <main className="scr">
      <button className="btn sm" onClick={() => nav(-1)} aria-label="Back">‹ Back</button>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <div className="av" style={{ width: 72, height: 72, fontSize: 22 }}>{initials(p.name)}</div>
        <div><h1>{p.name}</h1><div style={{ color: 'var(--ok)', fontSize: 13, fontWeight: 600 }}>Verified by CareX</div><div className="mt">{p.km} km away · {p.langs}</div></div>
      </div>
      <div className="grid2" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))', textAlign: 'center' }}>
        <div className="card" style={{ padding: 10 }}><b>{p.rating} ★</b><div className="mt">{p.reviews} reviews</div></div>
        <div className="card" style={{ padding: 10 }}><b>{p.years} yrs</b><div className="mt">experience</div></div>
        <div className="card" style={{ padding: 10 }}><b>{p.jobs}</b><div className="mt">jobs done</div></div>
      </div>
      <div className="card"><b>About</b><div className="tx2" style={{ marginTop: 4 }}>{p.about}</div></div>
      <div className="card"><b>Recent review</b><div className="tx2" style={{ marginTop: 4 }}>{p.review}</div></div>
    </main>
    <div style={{ padding: '14px 20px 20px', borderTop: '1px solid var(--bd)', background: 'var(--s1)', display: 'flex', alignItems: 'center', gap: 14 }}>
      <div><div className="mt">From</div><b style={{ fontSize: 18 }}>{rupee(p.rate)}/hr</b></div>
      <Link to={`/book/${p.id}?service=${service}`} className="btn p flex1">Request booking</Link>
    </div>
  </>);
}

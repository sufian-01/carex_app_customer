import { Link } from 'react-router-dom';
import { PROVIDERS, SERVICES } from '../lib/data';
import { Avatar } from '../components';
import { useStore } from '../lib/store';

export default function Home() {
  const s = useStore();
  const active = s.bookings.find((b) => ['searching', 'accepted', 'confirmed', 'started'].includes(b.status));
  const short = s.address.split(',')[0];
  return (
    <main className="scr">
      <Link to="/location" className="row" style={{ minHeight: 44 }}>
        <div><div className="mt">Care at</div><b style={{ fontSize: 16 }}>{short} ▾</b></div>
        <Avatar name={s.name} photo={s.photo} size={40} />
      </Link>
      <h1 style={{ fontSize: 26, lineHeight: 1.2, marginTop: 6 }}>Hi {s.name.split(' ')[0]}, what care does your family need?</h1>
      {active && <Link to={`/booking/${active.id}`} className="card hi" style={{ display: 'block' }}><b>Active booking · {active.service}</b><div className="mt">With {active.providerName} · tap to view</div></Link>}
      <div className="grid2">
        {SERVICES.map((sv) => {
          const n = PROVIDERS.filter((p) => p.service.includes(sv.id)).length;
          return (
            <Link key={sv.id} to={`/services/${sv.id}`} className="card" style={{ minHeight: 116 }}>
              <b>{sv.name}</b><div className="mt" style={{ margin: '4px 0' }}>{sv.blurb}</div>
              <div className="mt" style={{ color: 'var(--ok)' }}>{n} online</div>
            </Link>
          );
        })}
      </div>
      <Link to={`/services/${SERVICES[0].id}`} className="card hi">
        <b>Need someone right now?</b><div className="mt" style={{ marginBottom: 10 }}>We alert the nearest verified providers at once.</div>
        <span className="btn p" style={{ minHeight: 44 }}>Find a provider</span>
      </Link>
    </main>
  );
}

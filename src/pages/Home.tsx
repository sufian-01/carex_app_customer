import { Link } from 'react-router-dom';
import { Avatar, InstallPrompt, Loading } from '../components';
import { api } from '../lib/api';
import { shortAddress } from '../lib/format';
import { useQuery } from '../lib/hooks';
import { useLoc } from '../lib/loc';
import { useSession } from '../lib/session';
import { Availability, Booking } from '../lib/types';

export default function Home() {
  const { user } = useSession();
  const loc = useLoc()!;
  const av = useQuery(() => api<Availability>(`/catalog/services?lat=${loc.lat}&lng=${loc.lng}`), [loc.lat, loc.lng], 20000);
  const bk = useQuery(() => api<Booking[]>('/customer/bookings?limit=5'), [], 15000);
  const active = bk.data?.find((b) => ['requested', 'accepted', 'confirmed', 'in_progress'].includes(b.status));
  const toReview = bk.data?.find((b) => b.can_review);

  return (
    <main className="scr">
      <Link to="/location" className="row" style={{ minHeight: 44 }}>
        <div><div className="mt">Care at</div><b style={{ fontSize: 16 }}>{shortAddress(loc.label)} ▾</b></div>
        <Avatar name={user!.name} src={user!.photo_url} size={40} />
      </Link>
      <h1 style={{ fontSize: 26, lineHeight: 1.2, marginTop: 6 }}>Hi {user!.name.split(' ')[0]}, what care does your family need?</h1>
      <InstallPrompt />
      {active && <Link to={`/booking/${active.id}`} className="card hi" style={{ display: 'block' }}><b>Active booking · {active.service_name}</b><div className="mt">{active.provider ? `With ${active.provider.name}` : 'Finding a provider'} · tap to view</div></Link>}
      {toReview && <Link to={`/booking/${toReview.id}`} className="card" style={{ display: 'block' }}><b>How was {toReview.provider?.name}?</b><div className="mt">Tap to rate your visit</div></Link>}
      {av.loading && !av.data && <Loading />}
      {av.error && !av.data && <div className="banner" role="alert">{av.error.message} <button className="btn sm" onClick={av.reload}>Retry</button></div>}
      {av.data && !av.data.serviceable && (
        <div className="card hi"><b>We don't serve this address yet</b><div className="mt" style={{ margin: '4px 0 10px' }}>CareX is starting in South Delhi. Try another address, such as a relative's home in Jamia Nagar, Okhla or Saket.</div>
          <Link to="/location" className="btn p" style={{ minHeight: 44 }}>Change address</Link></div>)}
      {av.data?.serviceable && (
        <div className="grid2">
          {av.data.services.map((s) => (
            <Link key={s.slug} to={`/services/${s.slug}`} className="card" style={{ minHeight: 116 }}>
              <b>{s.name}</b><div className="mt" style={{ margin: '4px 0' }}>{s.description}</div>
              <div className="mt" style={{ color: s.providers_online ? 'var(--ok)' : 'var(--mt)' }}>{s.providers_online ? `${s.providers_online} online near you` : 'No one online right now'}</div>
            </Link>
          ))}
        </div>)}
    </main>
  );
}

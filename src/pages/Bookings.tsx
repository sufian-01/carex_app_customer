import { Link } from 'react-router-dom';
import { Loading } from '../components';
import { api } from '../lib/api';
import { rupees } from '../lib/format';
import { useQuery } from '../lib/hooks';
import { Booking } from '../lib/types';

const LABEL: Record<string, string> = { requested: 'Finding provider', accepted: 'Awaiting confirmation', confirmed: 'Confirmed', in_progress: 'In progress', completed: 'Completed', cancelled: 'Cancelled', no_provider: 'No provider' };

export default function Bookings() {
  const q = useQuery(() => api<Booking[]>('/customer/bookings?limit=50'), [], 15000);
  return (
    <main className="scr">
      <h1>Bookings</h1>
      {q.loading && !q.data && <Loading />}
      {q.error && !q.data && <div className="banner" role="alert">{q.error.message}</div>}
      {q.data?.length === 0 && <div className="card dash mt" style={{ textAlign: 'center' }}>No bookings yet. Book your first care visit from Home.</div>}
      {q.data?.map((b) => (
        <Link key={b.id} to={`/booking/${b.id}`} className="card">
          <div className="row"><b>{b.service_name}</b><b>{rupees(b.total_paise)}</b></div>
          <div className="mt">{b.provider?.name ?? 'No provider yet'} · {new Date(b.created_at).toLocaleDateString('en-IN')} · {LABEL[b.status] ?? b.status}</div>
        </Link>
      ))}
    </main>
  );
}

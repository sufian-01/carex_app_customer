import { Link } from 'react-router-dom';
import { rupee } from '../lib/data';
import { useStore } from '../lib/store';

export default function Bookings() {
  const { bookings } = useStore();
  return (
    <main className="scr">
      <h1>Bookings</h1>
      {bookings.length === 0 && <div className="card dash mt" style={{ textAlign: 'center' }}>No bookings yet. Book your first care visit from Home.</div>}
      {bookings.map((b) => (
        <Link key={b.id} to={`/booking/${b.id}`} className="card">
          <div className="row"><b>{b.service}</b><b>{rupee(b.total)}</b></div>
          <div className="mt">{b.providerName} · {new Date(b.createdAt).toLocaleDateString('en-IN')} · {b.status}</div>
        </Link>
      ))}
    </main>
  );
}

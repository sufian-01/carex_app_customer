import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { rupee } from '../lib/data';
import { updateBooking, useStore } from '../lib/store';

const LOCK = 100;

export default function BookingPage() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const b = useStore().bookings.find((x) => x.id === id);
  const [pay, setPay] = useState<'online' | 'cash'>('online');
  const [sos, setSos] = useState(false);
  const [stars, setStars] = useState(0);

  const searching = b?.status === 'searching';
  useEffect(() => {
    if (!searching) return;
    // MOCK dispatch: pretend a provider accepts after a few seconds.
    // TODO backend: WebSocket /ws pushes "booking.accepted"; see PLAN.md dispatch.
    const t = setTimeout(() => updateBooking(id, { status: 'accepted' }), 5000);
    return () => clearTimeout(t);
  }, [searching, id]);

  if (!b) return <Navigate to="/" replace />;

  const Back = <button className="btn sm" onClick={() => nav('/')} aria-label="Home">‹ Home</button>;

  if (b.status === 'searching') return (
    <main className="scr" style={{ alignItems: 'center', textAlign: 'center' }}>
      <h1 style={{ alignSelf: 'flex-start' }}>Request sent</h1>
      <div style={{ position: 'relative', width: 260, height: 260, margin: '40px 0 10px' }} aria-hidden="true">
        <div className="ring" /><div className="ring" /><div className="ring" />
        <div className="pt" style={{ position: 'absolute', left: 122, top: 122, width: 16, height: 16, borderRadius: '50%', background: 'var(--pri)', boxShadow: '0 0 0 8px rgba(14,165,233,.25)' }} />
      </div>
      <h2 role="status">Alerting providers near you</h2>
      <p className="mt" style={{ maxWidth: 280 }}>Usually accepted within a minute. We'll widen the search if nobody responds.</p>
      <div className="flex1" />
      <button className="btn" onClick={() => { updateBooking(b.id, { status: 'cancelled' }); }}>Cancel request</button>
    </main>
  );

  if (b.status === 'accepted') return (
    <main className="scr">
      <span className="pill ok">{b.providerName} accepted</span>
      <h1>Confirm your booking</h1>
      <div className="card"><b>{b.providerName}</b><div className="mt">{b.service} · arrives in about 8 min</div></div>
      <div className="mt">Payment method</div>
      <button type="button" className="card" aria-pressed={pay === 'online'} onClick={() => setPay('online')}
        style={{ textAlign: 'left', color: 'var(--tx)', font: 'inherit', cursor: 'pointer', ...(pay === 'online' ? { borderColor: 'rgba(14,165,233,.5)', background: 'rgba(14,165,233,.08)' } : {}) }}>
        <div className="row"><b>Pay online</b><b>{rupee(b.total)}</b></div><div className="mt">UPI, card or netbanking</div></button>
      <button type="button" className="card" aria-pressed={pay === 'cash'} onClick={() => setPay('cash')}
        style={{ textAlign: 'left', color: 'var(--tx)', font: 'inherit', cursor: 'pointer', ...(pay === 'cash' ? { borderColor: 'rgba(14,165,233,.5)', background: 'rgba(14,165,233,.08)' } : {}) }}>
        <b>Pay after service</b><div className="mt">Cash or UPI to provider · {rupee(LOCK)} now to lock the booking</div></button>
      <div className="flex1" />
      {/* TODO backend: POST /v1/customer/bookings/{id}/pay → Razorpay checkout */}
      <button className="btn p" onClick={() => updateBooking(b.id, { status: 'confirmed', payMode: pay })}>
        {pay === 'online' ? `Pay ${rupee(b.total)} and confirm` : `Pay ${rupee(LOCK)} and confirm`}</button>
      <button className="btn" onClick={() => updateBooking(b.id, { status: 'cancelled' })}>Cancel</button>
      <div className="mt" style={{ textAlign: 'center' }}>Free cancellation within 5 minutes.</div>
    </main>
  );

  if (b.status === 'confirmed' || b.status === 'started') return (
    <main className="scr">
      {Back}
      <span className="pill pri">{b.status === 'confirmed' ? `${b.providerName} is on the way` : 'Service in progress'}</span>
      <div className="map" role="img" aria-label="Map showing provider approaching your location">
        <div className="road" />
        <div className="pt" style={{ left: '18%', top: '62%', background: 'var(--ok)', boxShadow: '0 0 0 6px rgba(16,185,129,.25)' }} />
        <div className="pt" style={{ left: '75%', top: '30%', background: 'var(--pri)', boxShadow: '0 0 0 6px rgba(14,165,233,.25)' }} />
      </div>
      <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}><div className="flex1"><b>{b.providerName}</b><div className="mt">{b.service} · {b.payMode === 'online' ? 'Paid online' : `Pay ${rupee(b.total - LOCK)} after service`}</div></div><a className="btn sm" href="tel:+910000000000">Call</a></div>
      {b.status === 'confirmed' && <div className="card hi" style={{ textAlign: 'center' }}><div className="mt">Share this code to start service</div><h1 style={{ fontSize: 34, letterSpacing: '.3em', marginTop: 4 }} aria-label={`Code ${b.otp.split('').join(' ')}`}>{b.otp}</h1></div>}
      <div className="flex1" />
      {sos && <div role="status" className="card" style={{ borderColor: 'rgba(239,68,68,.3)' }}>Alert sent to the CareX team (demo). They will call you.</div>}
      <button className="btn bad" onClick={() => setSos(true) /* TODO backend: POST /v1/support/sos */}>SOS — alert CareX team</button>
      {import.meta.env.DEV && b.status === 'confirmed' && <button className="btn dev" onClick={() => updateBooking(b.id, { status: 'started' })}>DEV: provider entered OTP</button>}
      {import.meta.env.DEV && b.status === 'started' && <button className="btn dev" onClick={() => updateBooking(b.id, { status: 'completed' })}>DEV: provider completed</button>}
    </main>
  );

  if (b.status === 'completed') return (
    <main className="scr">
      <span className="pill ok">Completed</span>
      <h1>How was {b.providerName}?</h1>
      <div className="chips" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => <button key={n} role="radio" aria-checked={(b.rating ?? stars) === n} className={'chip' + ((b.rating ?? stars) >= n ? ' on' : '')} onClick={() => setStars(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`}>{n} ★</button>)}
      </div>
      <div className="card"><div className="row"><span>Total</span><b>{rupee(b.total)}</b></div><div className="mt">{b.payMode === 'online' ? 'Paid online' : 'Pay the remaining amount to your provider'}</div></div>
      <div className="flex1" />
      {/* TODO backend: POST /v1/customer/bookings/{id}/review */}
      <button className="btn p" disabled={!stars} onClick={() => { updateBooking(b.id, { rating: stars }); nav('/'); }}>Submit rating</button>
      <Link to="/" className="btn">Skip</Link>
    </main>
  );

  return (
    <main className="scr">{Back}<h1>Booking cancelled</h1><p className="tx2">Your request with {b.providerName} was cancelled. You were not charged.</p><Link to="/" className="btn p">Book again</Link></main>
  );
}

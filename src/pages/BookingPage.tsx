import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar, ErrorText, Loading } from '../components';
import { api } from '../lib/api';
import { rupees } from '../lib/format';
import { errMsg, useQuery } from '../lib/hooks';
import { Booking, PublicConfig } from '../lib/types';

const LIVE = ['requested', 'accepted', 'confirmed', 'in_progress'];

export default function BookingPage() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const [poll, setPoll] = useState(3000);
  const q = useQuery(async () => {
    const b = await api<Booking>(`/customer/bookings/${id}`);
    setPoll(LIVE.includes(b.status) ? 3000 : 0);
    return b;
  }, [id], poll);
  const cfg = useQuery(() => api<PublicConfig>('/catalog/config', { auth: false }), []);
  const [pay, setPay] = useState<'online' | 'cash'>('cash');
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sos, setSos] = useState(false);

  async function act(fn: () => Promise<unknown>) {
    setBusy(true); setErr('');
    try { await fn(); await q.reload(); setPoll(3000); } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  }
  const post = (p: string, body?: unknown) => api(`/customer/bookings/${id}${p}`, { body: body ?? {} });

  const b = q.data;
  if (!b) return <main className="scr">{q.loading ? <Loading /> : <><div className="banner" role="alert">{q.error?.message ?? 'Booking not found'}</div><Link to="/" className="btn">Home</Link></>}</main>;
  const Report = <Link to={`/report?booking=${b.id}`} className="mt" style={{ textAlign: 'center', textDecoration: 'underline', padding: 8 }}>Report a problem with this booking</Link>;
  const Home = <button className="btn sm" onClick={() => nav('/')} aria-label="Home">‹ Home</button>;
  const online = cfg.data?.online_payments ?? false;
  const lock = b.cash_lock_paise;

  if (b.status === 'requested') return (
    <main className="scr" style={{ alignItems: 'center', textAlign: 'center' }}>
      <h1 style={{ alignSelf: 'flex-start' }}>Request sent</h1>
      <div style={{ position: 'relative', width: 240, height: 240, margin: '30px 0 10px', flex: 'none' }} aria-hidden="true">
        <div className="ring" /><div className="ring" /><div className="ring" />
        <div style={{ position: 'absolute', left: 112, top: 112, width: 16, height: 16, borderRadius: '50%', background: 'var(--pri)', boxShadow: '0 0 0 8px rgba(14,165,233,.25)' }} />
      </div>
      <h2 role="status">Alerting providers near you</h2>
      <p className="mt" style={{ maxWidth: 300 }}>{b.scheduled_at ? `Scheduled for ${new Date(b.scheduled_at).toLocaleString('en-IN')}. ` : ''}Usually accepted within a minute. Keep this screen open.</p>
      <ErrorText error={err} />
      <div className="flex1" />
      <button className="btn" disabled={busy} onClick={() => act(() => post('/cancel'))}>Cancel request</button>
    </main>);

  if (b.status === 'no_provider') return (
    <main className="scr">{Home}<h1>No one accepted yet</h1><p className="tx2">No provider could take this request right now. You were not charged. Try again, or pick a specific provider.</p>
      <Link to={`/services/${b.service_slug}`} className="btn p">Try again</Link></main>);

  if (b.status === 'accepted') return (
    <main className="scr">
      <span className="pill ok">{b.provider?.name} accepted</span>
      <h1>Confirm your booking</h1>
      <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}><Avatar name={b.provider?.name ?? ''} src={b.provider?.photo_url} /><div><b>{b.provider?.name}</b><div className="mt">{b.service_name} · {b.hours} hrs{b.provider?.rating ? ` · ${b.provider.rating} ★` : ''}</div></div></div>
      <div className="mt">Payment method</div>
      {online && (
        <button type="button" className="card" aria-pressed={pay === 'online'} onClick={() => setPay('online')}
          style={{ textAlign: 'left', color: 'var(--tx)', font: 'inherit', cursor: 'pointer', ...(pay === 'online' ? { borderColor: 'rgba(14,165,233,.5)', background: 'rgba(14,165,233,.08)' } : {}) }}>
          <div className="row"><b>Pay online</b><b>{rupees(b.total_paise)}</b></div><div className="mt">UPI, card or netbanking</div></button>)}
      <button type="button" className="card" aria-pressed={pay === 'cash' || !online} onClick={() => setPay('cash')}
        style={{ textAlign: 'left', color: 'var(--tx)', font: 'inherit', cursor: 'pointer', ...(pay === 'cash' || !online ? { borderColor: 'rgba(14,165,233,.5)', background: 'rgba(14,165,233,.08)' } : {}) }}>
        <div className="row"><b>Pay after service</b><b>{rupees(b.total_paise)}</b></div>
        <div className="mt">Pay your provider in cash or UPI when the visit is done{lock > 0 ? ` · ${rupees(lock)} now to lock the booking` : ''}.</div></button>
      <ErrorText error={err} />
      <div className="flex1" />
      <button className="btn p" disabled={busy} onClick={() => act(() => post('/pay', { mode: online ? pay : 'cash' }))}>{busy ? 'Confirming…' : (online && pay === 'online') ? `Pay ${rupees(b.total_paise)} and confirm` : 'Confirm booking'}</button>
      <button className="btn" disabled={busy} onClick={() => act(() => post('/cancel'))}>Cancel</button>
      <div className="mt" style={{ textAlign: 'center' }}>Free cancellation within {Math.round((cfg.data?.free_cancel_sec ?? 300) / 60)} minutes of confirming.</div>
    </main>);

  if (b.status === 'confirmed' || b.status === 'in_progress') return (
    <main className="scr">
      {Home}
      <span className="pill pri">{b.status === 'confirmed' ? `${b.provider?.name} is on the way` : 'Service in progress'}</span>
      <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Avatar name={b.provider?.name ?? ''} src={b.provider?.photo_url} />
        <div className="flex1"><b>{b.provider?.name}</b><div className="mt">{b.service_name} · {b.hours} hrs</div></div>
        {b.provider?.phone && <a className="btn sm" href={`tel:+${b.provider.phone}`}>Call</a>}
      </div>
      <div className="card"><div className="mt">Address</div><div>{b.address_line}</div><div className="mt" style={{ marginTop: 6 }}>{b.pay_mode === 'online' ? 'Paid online' : `Pay ${rupees(b.total_paise - lock)} to your provider after service`}</div></div>
      {b.status === 'confirmed' && b.start_code && <div className="card hi" style={{ textAlign: 'center' }}><div className="mt">Share this code with your provider to start</div><div className="otpbig" aria-label={`Code ${b.start_code.split('').join(' ')}`}>{b.start_code}</div></div>}
      <ErrorText error={err} />
      <div className="flex1" />
      {sos && <div role="status" className="card" style={{ borderColor: 'rgba(239,68,68,.3)' }}>Alert sent to the CareX team. They will contact you.</div>}
      <button className="btn bad" onClick={() => act(async () => { await post('/sos'); setSos(true); })}>SOS — alert CareX team</button>
      {b.status === 'confirmed' && <button className="btn" disabled={busy} onClick={() => confirm('Cancel this booking?') && act(() => post('/cancel'))}>Cancel booking</button>}
      {Report}
    </main>);

  if (b.status === 'completed') return (
    <main className="scr">
      {Home}
      <span className="pill ok">Completed</span>
      <h1>{b.can_review ? `How was ${b.provider?.name}?` : 'Thanks for booking with CareX'}</h1>
      {b.can_review && (<>
        <div className="chips" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => <button key={n} role="radio" aria-checked={stars === n} className={'chip' + (stars >= n ? ' on' : '')} onClick={() => setStars(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`}>{n} ★</button>)}
        </div>
        <div><label htmlFor="rv">Add a comment (optional)</label><textarea id="rv" className="in" rows={3} maxLength={1000} style={{ padding: 12 }} value={text} onChange={(e) => setText(e.target.value)} /></div>
      </>)}
      <div className="card"><div className="row"><span>Total</span><b>{rupees(b.total_paise)}</b></div><div className="mt">{b.pay_mode === 'online' ? 'Paid online' : 'Pay your provider directly if you have not already'}</div></div>
      <ErrorText error={err} />
      <div className="flex1" />
      {b.can_review && <button className="btn p" disabled={!stars || busy} onClick={() => act(() => post('/review', { rating: stars, text }))}>Submit rating</button>}
      <Link to="/" className="btn">Done</Link>
      {Report}
    </main>);

  return (<main className="scr">{Home}<h1>Booking cancelled</h1><p className="tx2">This booking was cancelled{b.pay_mode === 'online' ? '. Any online payment will be refunded.' : '.'}</p><Link to="/" className="btn p">Book again</Link></main>);
}

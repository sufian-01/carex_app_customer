import { useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FEE, PROVIDERS, SERVICES, rupee } from '../lib/data';
import { addBooking, useStore } from '../lib/store';

const HOURS = [2, 3, 4, 6, 8];

export default function Book() {
  const { id } = useParams();
  const [q] = useSearchParams();
  const nav = useNavigate();
  const s = useStore();
  const [hours, setHours] = useState(3);
  const [when, setWhen] = useState<'now' | 'later'>('now');
  const [note, setNote] = useState('');
  const p = PROVIDERS.find((x) => x.id === id);
  if (!p) return <Navigate to="/" replace />;
  const svId = q.get('service') ?? p.service[0];
  const svName = SERVICES.find((x) => x.id === svId)?.name ?? svId;
  const price = p.rate * hours;

  function send() {
    // TODO backend: POST /v1/customer/bookings → starts dispatch to nearby providers
    const bid = String(Date.now());
    addBooking({
      id: bid, providerId: p!.id, providerName: p!.name, service: svName, hours, price, fee: FEE, total: price + FEE,
      address: s.address, when, note, status: 'searching', payMode: null, otp: String(1000 + Math.floor(Math.random() * 9000)), createdAt: Date.now()
    });
    nav(`/booking/${bid}`, { replace: true });
  }

  return (
    <main className="scr">
      <button className="btn sm" onClick={() => nav(-1)} aria-label="Back">‹ Back</button>
      <h1>Confirm request</h1>
      <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}><div className="av">{p.name.split(' ').map((x) => x[0]).join('')}</div><div><b>{p.name}</b><div className="mt">{svName} · {p.rating} ★</div></div></div>
      <div className="card"><div className="mt">When</div>
        <div className="chips" style={{ marginTop: 8 }}>
          <button className={'chip' + (when === 'now' ? ' on' : '')} aria-pressed={when === 'now'} onClick={() => setWhen('now')}>Now</button>
          <button className={'chip' + (when === 'later' ? ' on' : '')} aria-pressed={when === 'later'} onClick={() => setWhen('later')}>Schedule</button></div></div>
      <div className="card"><div className="mt">How many hours?</div>
        <div className="chips" style={{ marginTop: 8 }}>{HOURS.map((h) => <button key={h} className={'chip' + (hours === h ? ' on' : '')} aria-pressed={hours === h} onClick={() => setHours(h)}>{h} hrs</button>)}</div></div>
      <div className="card"><div className="mt">Where</div><div>{s.address}</div></div>
      <div className="card"><label htmlFor="note">Notes for provider (optional)</label>
        <input id="note" className="in" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. wheelchair needed" /></div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="row"><span>Service · {hours} hrs × {rupee(p.rate)}</span><span>{rupee(price)}</span></div>
        <div className="row"><span>Platform fee</span><span>{rupee(FEE)}</span></div>
        <div className="row" style={{ borderTop: '1px solid var(--bd)', paddingTop: 8 }}><b>Total</b><b>{rupee(price + FEE)}</b></div>
      </div>
      <div className="flex1" />
      <button className="btn p" onClick={send}>Send request</button>
      <div className="mt" style={{ textAlign: 'center' }}>You pay only after the provider accepts.</div>
    </main>
  );
}

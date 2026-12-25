import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ErrorText, Loading } from '../components';
import { api, ApiError } from '../lib/api';
import { rupees } from '../lib/format';
import { errMsg, useQuery } from '../lib/hooks';
import { useLoc } from '../lib/loc';
import { Availability, Booking, ProviderDetail, PublicConfig } from '../lib/types';

const pad = (n: number) => String(n).padStart(2, '0');
const localInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export default function Book() {
  const { id = '' } = useParams();
  const [qs] = useSearchParams();
  const service = qs.get('service') ?? '';
  const nav = useNavigate();
  const loc = useLoc()!;
  const auto = id === 'auto';
  const cfg = useQuery(() => api<PublicConfig>('/catalog/config', { auth: false }), []);
  const svc = useQuery(() => api<Availability>(`/catalog/services?lat=${loc.lat}&lng=${loc.lng}`), [loc.lat, loc.lng]);
  const prov = useQuery(() => (auto ? Promise.resolve(null) : api<ProviderDetail>(`/customer/providers/${id}?service=${service}&lat=${loc.lat}&lng=${loc.lng}`)), [id, service]);
  const s = svc.data?.services.find((x) => x.slug === service);
  const [hours, setHours] = useState(0);
  const [when, setWhen] = useState<'now' | 'later'>('now');
  const [at, setAt] = useState(() => localInput(new Date(Date.now() + 3600e3)));
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (s && !hours) setHours(Math.max(s.min_hours, 3)); }, [s, hours]);

  if (!cfg.data || !s || (!auto && !prov.data && prov.loading)) return <main className="scr"><Loading /></main>;
  const rate = auto ? s.suggested_rate_paise : prov.data?.rate_paise ?? s.suggested_rate_paise;
  const price = rate * hours;
  const total = price + cfg.data.platform_fee_paise;
  const hourOpts = [2, 3, 4, 6, 8].filter((h) => h >= s.min_hours);

  async function send() {
    setBusy(true); setErr('');
    try {
      const b = await api<Booking>('/customer/bookings', { body: {
        service_slug: service, address_line: loc.label, lat: loc.lat, lng: loc.lng, hours, note: note.trim(),
        scheduled_at: when === 'later' ? new Date(at).toISOString() : null, provider_id: auto ? null : id } });
      nav(`/booking/${b.id}`, { replace: true });
    } catch (e) {
      if (e instanceof ApiError && e.code === 'open_request') setErr('You already have a request in progress. Open it from Home or Bookings.');
      else setErr(errMsg(e));
      setBusy(false);
    }
  }

  return (
    <main className="scr">
      <button className="btn sm" onClick={() => nav(-1)} aria-label="Back">‹ Back</button>
      <h1>Confirm request</h1>
      <div className="card"><b>{auto ? 'Auto-match' : prov.data?.name}</b><div className="mt">{s.name}{auto ? ' · nearest verified providers are alerted' : ` · ${prov.data?.rating_count ? prov.data.rating + ' ★' : 'New'}`}</div></div>
      <div className="card"><div className="mt">When</div>
        <div className="chips" style={{ marginTop: 8 }}>
          <button className={'chip' + (when === 'now' ? ' on' : '')} aria-pressed={when === 'now'} onClick={() => setWhen('now')}>Now</button>
          <button className={'chip' + (when === 'later' ? ' on' : '')} aria-pressed={when === 'later'} onClick={() => setWhen('later')}>Schedule</button></div>
        {when === 'later' && <div style={{ marginTop: 10 }}><label htmlFor="at">Date and time</label><input id="at" type="datetime-local" className="in" value={at} min={localInput(new Date(Date.now() + 31 * 60e3))} onChange={(e) => setAt(e.target.value)} /></div>}</div>
      <div className="card"><div className="mt">How many hours?</div>
        <div className="chips" style={{ marginTop: 8 }}>{hourOpts.map((h) => <button key={h} className={'chip' + (hours === h ? ' on' : '')} aria-pressed={hours === h} onClick={() => setHours(h)}>{h} hrs</button>)}</div></div>
      <div className="card"><div className="mt">Where</div><div>{loc.label}</div></div>
      <div className="card"><label htmlFor="note">Notes for provider (optional)</label>
        <input id="note" className="in" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. wheelchair needed" /></div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="row"><span>Service · {hours} hrs × {rupees(rate)}</span><span>{rupees(price)}</span></div>
        <div className="row"><span>Platform fee</span><span>{rupees(cfg.data.platform_fee_paise)}</span></div>
        <div className="row" style={{ borderTop: '1px solid var(--bd)', paddingTop: 8 }}><b>Total</b><b>{rupees(total)}</b></div>
        {auto && <div className="mt">Auto-match uses the standard rate. The final price is shown before you pay.</div>}
      </div>
      <ErrorText error={err} />
      <div className="flex1" />
      <button className="btn p" onClick={send} disabled={busy || !hours}>{busy ? 'Sending…' : 'Send request'}</button>
      <div className="mt" style={{ textAlign: 'center' }}>You pay only after a provider accepts.</div>
    </main>
  );
}

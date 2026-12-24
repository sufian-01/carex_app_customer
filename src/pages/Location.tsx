import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setState, useStore } from '../lib/store';

const SAVED = ['Parents\' home · Okhla, New Delhi', 'Home · Jamia Nagar, New Delhi'];

export default function Location({ first }: { first?: boolean }) {
  const s = useStore();
  const nav = useNavigate();
  const [addr, setAddr] = useState(s.address);
  const [msg, setMsg] = useState('');

  function save(value: string) {
    setState({ address: value });
    if (!first) nav('/');
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (addr.trim().length < 6) return setMsg('Enter a fuller address.');
    save(addr.trim());
  }
  function live() {
    if (!navigator.geolocation) return setMsg('Live location is not available. Type your address instead.');
    setMsg('Finding you…');
    navigator.geolocation.getCurrentPosition(
      // TODO backend/maps: reverse-geocode lat/lng to an address and send coordinates with the request.
      (p) => save(`Live location (${p.coords.latitude.toFixed(4)}, ${p.coords.longitude.toFixed(4)})`),
      () => setMsg('Could not get your location. Allow access or type your address.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <main className="scr">
      <div className="map" aria-hidden="true"><div className="road" />
        <div style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0 }}>
          <div style={{ position: 'absolute', width: 120, height: 120, left: -60, top: -60 }}><div className="ring" /><div className="ring" /><div className="ring" /></div>
          <div className="pt" style={{ left: -8, top: -8, background: 'var(--pri)', boxShadow: '0 0 0 6px rgba(14,165,233,.25)' }} /></div></div>
      <h1>Where do you need care?</h1>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div><label htmlFor="a">Search or type address</label>
          <input id="a" className="in" value={addr} onChange={(e) => setAddr(e.target.value)} autoComplete="street-address" placeholder="Flat, building, locality" /></div>
        <button type="button" className="btn" style={{ color: 'var(--pri-h)' }} onClick={live}>Use my live location</button>
        {msg && <div role="status" className="mt">{msg}</div>}
        <div className="mt">Saved</div>
        {SAVED.map((v) => <button type="button" key={v} className="card" style={{ textAlign: 'left', color: 'var(--tx)', font: 'inherit', cursor: 'pointer', minHeight: 48 }} onClick={() => save(v)}>{v}</button>)}
        <button className="btn p" type="submit">Confirm location</button>
      </form>
    </main>
  );
}

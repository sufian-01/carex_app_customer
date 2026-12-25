import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ErrorText } from '../components';
import { Loc, currentPosition, recentLocs, reversePlace, searchPlaces, setLoc } from '../lib/loc';

export default function Location({ first }: { first?: boolean }) {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Loc[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (q.trim().length < 3) { setResults([]); return; }
    const t = setTimeout(async () => {
      setBusy(true); setMsg('');
      try { const r = await searchPlaces(q.trim()); setResults(r); if (!r.length) setMsg('No match. Try adding your area or landmark.'); }
      catch { setMsg('Search is unavailable. Use live location instead.'); }
      finally { setBusy(false); }
    }, 700);
    return () => clearTimeout(t);
  }, [q]);

  function choose(l: Loc) { setLoc(l); if (!first) nav('/'); }
  async function live() {
    setBusy(true); setMsg('Finding you…');
    try { const p = await currentPosition(); choose({ ...p, label: await reversePlace(p.lat, p.lng) }); } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  }
  const recent = recentLocs();

  return (
    <main className="scr">
      <h1>Where do you need care?</h1>
      <button type="button" className="btn p" onClick={live} disabled={busy}>Use my live location</button>
      <div><label htmlFor="a">Or search your address</label>
        <input id="a" className="in" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" placeholder="Area, building or landmark, e.g. Jamia Nagar" /></div>
      {busy && <div role="status" className="mt">Searching…</div>}
      <ErrorText error={msg} />
      {results.length > 0 && <div className="sugg" role="listbox" aria-label="Address suggestions">{results.map((r) => <button type="button" role="option" aria-selected="false" key={r.label + r.lat} onClick={() => choose(r)}>{r.label}</button>)}</div>}
      {recent.length > 0 && !results.length && (<><div className="mt">Recent</div><div className="sugg">{recent.map((r) => <button type="button" key={r.label} onClick={() => choose(r)}>{r.label}</button>)}</div></>)}
      <div className="mt" style={{ marginTop: 'auto' }}>Address search by © OpenStreetMap contributors</div>
    </main>
  );
}

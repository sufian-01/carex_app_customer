import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PhotoPicker } from '../components';
import { reset, setState, useStore } from '../lib/store';

export default function Profile() {
  const s = useStore();
  const [name, setName] = useState(s.name);
  const [saved, setSaved] = useState(false);
  return (
    <main className="scr">
      <h1>Profile</h1>
      <PhotoPicker name={s.name} photo={s.photo} onChange={(p) => setState({ photo: p })} />
      <div><label htmlFor="nm">Full name</label>
        <input id="nm" className="in" value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} /></div>
      <button className="btn" disabled={name.trim().length < 2 || name.trim() === s.name} onClick={() => { setState({ name: name.trim() }); setSaved(true); }}>Save name</button>
      {saved && <div role="status" className="mt">Saved.</div>}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row"><span>Mobile</span><b>{s.phone || 'Not added'}</b></div>
        <div className="row"><span>Email</span><b>{s.email || 'Not added'}</b></div>
        <div className="row"><span>Address</span><b style={{ textAlign: 'right' }}>{s.address}</b></div>
      </div>
      <Link to="/location" className="btn">Change address</Link>
      <div className="flex1" />
      <button className="btn bad" onClick={reset}>Sign out</button>
    </main>
  );
}

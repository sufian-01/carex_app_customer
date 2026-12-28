import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ContactLink, ErrorText, InstallPrompt, PhotoPicker } from '../components';
import { LANDING_URL } from '../config';
import { api } from '../lib/api';
import { errMsg } from '../lib/hooks';
import { useLoc } from '../lib/loc';
import { logout, refreshUser, useSession } from '../lib/session';

export default function Profile() {
  const { user } = useSession();
  const loc = useLoc();
  const [name, setName] = useState(user!.name);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  async function save() {
    setErr(''); setMsg('');
    try { await api('/me', { method: 'PATCH', body: { name: name.trim() } }); await refreshUser(); setMsg('Saved.'); } catch (e) { setErr(errMsg(e)); }
  }
  return (
    <main className="scr">
      <h1>Profile</h1>
      <PhotoPicker user={user!} />
      <div><label htmlFor="nm">Full name</label><input id="nm" className="in" value={name} onChange={(e) => { setName(e.target.value); setMsg(''); }} /></div>
      <button className="btn" disabled={name.trim().length < 2 || name.trim() === user!.name} onClick={save}>Save name</button>
      {msg && <div role="status" className="mt">{msg}</div>}
      <ErrorText error={err} />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row"><span>Mobile</span><b>{user!.phone ? `+${user!.phone}` : 'Not added'}</b></div>
        <div className="row"><span>Email</span><b>{user!.email ?? 'Not added'}</b></div>
        <div className="row"><span>Address</span><b style={{ textAlign: 'right' }}>{loc?.label}</b></div>
      </div>
      <ContactLink user={user!} />
      <Link to="/location" className="btn">Change address</Link>
      <Link to="/report" className="btn">Report a problem or safety concern</Link>
      <InstallPrompt />
      <a className="mt" href={`${LANDING_URL}/provider-policy`} style={{ textAlign: 'center' }}>Terms and policies</a>
      <div className="flex1" />
      <button className="btn bad" onClick={logout}>Sign out</button>
    </main>
  );
}

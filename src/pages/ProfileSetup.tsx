import { useState } from 'react';
import { ContactLink, ErrorText, PhotoPicker } from '../components';
import { api } from '../lib/api';
import { errMsg } from '../lib/hooks';
import { refreshUser, User } from '../lib/session';

export default function ProfileSetup({ user }: { user: User }) {
  const [name, setName] = useState(user.name);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function save() {
    if (name.trim().length < 2) return setErr('Enter your name.');
    setBusy(true); setErr('');
    try { await api('/me', { method: 'PATCH', body: { name: name.trim() } }); await refreshUser(); } catch (e) { setErr(errMsg(e)); setBusy(false); }
  }
  return (
    <main className="scr">
      <h1>Set up your profile</h1>
      <p className="tx2" style={{ margin: 0 }}>Providers see your name and photo when you book.</p>
      <PhotoPicker user={user} label="Add photo (optional)" />
      <div><label htmlFor="nm">Full name</label><input id="nm" className="in" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
      <ContactLink user={user} />
      <ErrorText error={err} />
      <div className="flex1" />
      <button className="btn p" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Continue'}</button>
    </main>
  );
}

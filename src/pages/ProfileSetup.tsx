import { useState } from 'react';
import { PhotoPicker } from '../components';
import { setState, useStore } from '../lib/store';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ProfileSetup() {
  const s = useStore();
  const [name, setName] = useState(s.name);
  const [other, setOther] = useState('');
  const [err, setErr] = useState('');
  const missing = s.phone ? 'email' : 'phone';

  function save() {
    if (name.trim().length < 2) return setErr('Enter your name.');
    const patch: Record<string, string> = { name: name.trim() };
    if (other) {
      // TODO backend: POST /v1/me/contact/otp then /v1/me/contact/verify to verify the second contact
      if (missing === 'email') { if (!EMAIL_RE.test(other)) return setErr('Enter a valid email or leave it empty.'); patch.email = other.toLowerCase(); }
      else { if (!/^[6-9]\d{9}$/.test(other)) return setErr('Enter a valid 10-digit number or leave it empty.'); patch.phone = other; }
    }
    setState(patch);
  }

  return (
    <main className="scr">
      <h1>Set up your profile</h1>
      <p className="tx2" style={{ margin: 0 }}>Providers see your name and photo when you book.</p>
      <PhotoPicker name={name} photo={s.photo} onChange={(p) => setState({ photo: p })} label="Add photo (optional)" />
      <div><label htmlFor="nm">Full name</label><input id="nm" className="in" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div><label htmlFor="ot">{missing === 'email' ? 'Email (optional, for receipts and a second way to sign in)' : 'Mobile number (optional, for provider calls)'}</label>
        <input id="ot" className="in" type={missing === 'email' ? 'email' : 'tel'} inputMode={missing === 'email' ? 'email' : 'numeric'} value={other}
          onChange={(e) => setOther(missing === 'email' ? e.target.value : e.target.value.replace(/\D/g, '').slice(0, 10))} /></div>
      {err && <div role="alert" className="err">{err}</div>}
      <div className="flex1" />
      <button className="btn p" onClick={save}>Continue</button>
    </main>
  );
}

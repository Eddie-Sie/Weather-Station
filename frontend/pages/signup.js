import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { api, setToken } from '../lib/api';
import AuthShell, { Field, PasswordInput, SubmitButton, inputClass, friendlyError } from '../components/AuthShell';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (password.length < 8) { setErr(friendlyError({ message: 'password_too_short' })); return; }
    setBusy(true);
    try {
      const { token } = await api('/api/auth/signup', { method: 'POST', body: { email: email.trim(), password, name: name.trim() }, auth: false });
      setToken(token);
      router.push('/dashboard');
    } catch (e) { setErr(friendlyError(e)); setBusy(false); }
  }

  return (
    <AuthShell bubble="Hi! I'm Lumi! Let's set up your account so you can explore.">
      <Head><title>Create account · ClimateSignal AI</title></Head>
      <form onSubmit={submit}>
        <h1 className="text-[28px] font-black leading-tight text-ink md:text-[32px]">Create Your Account</h1>
        <p className="mb-5 mt-1 text-base font-semibold text-ink-soft">Join ClimateSignal and watch your station's data come alive.</p>

        <Field label="Your Name">
          <input value={name} onChange={e => setName(e.target.value)} autoComplete="name" placeholder="Your name" className={inputClass} />
        </Field>
        <Field label="Your Email">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email"
                 placeholder="you@example.com" className={inputClass} />
        </Field>
        <Field label="Password (at least 8 characters)">
          <PasswordInput value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" placeholder="Make it a good one" />
        </Field>

        {err && <p role="alert" className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-[15px] font-bold text-rose-700">{err}</p>}

        <SubmitButton busy={busy}>Create my account →</SubmitButton>

        <p className="mt-5 text-center text-[15px] font-semibold text-ink-soft">
          Already have an account? <Link className="font-extrabold text-signal underline" href="/">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}

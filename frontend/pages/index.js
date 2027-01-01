import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { api, setToken } from '../lib/api';
import AuthShell, { Field, PasswordInput, SubmitButton, inputClass, friendlyError } from '../components/AuthShell';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const { token } = await api('/api/auth/login', { method: 'POST', body: { email: email.trim(), password }, auth: false });
      setToken(token);
      router.push('/dashboard');
    } catch (e) { setErr(friendlyError(e)); setBusy(false); }
  }

  return (
    <AuthShell bubble="Welcome back, young scientist! Let's log in and explore!">
      <Head><title>Log in · ClimateSignal AI</title></Head>
      <form onSubmit={submit}>
        <h1 className="text-[28px] font-black leading-tight text-ink md:text-[32px]">Log In to Your Dashboard</h1>
        <p className="mb-5 mt-1 text-base font-semibold text-ink-soft">Ready to check the air, weather, and environment?</p>

        <Field label="Your Email">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email"
                 placeholder="you@example.com" className={inputClass} />
        </Field>
        <Field label="Password">
          <PasswordInput value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
        </Field>

        {err && <p role="alert" className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-[15px] font-bold text-rose-700">{err}</p>}

        <SubmitButton busy={busy}>Let's Go! →</SubmitButton>

        <p className="mt-5 text-center text-[15px] font-semibold text-ink-soft">
          First time here? <Link className="font-extrabold text-signal underline" href="/signup">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}

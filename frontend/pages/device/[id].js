import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api, setToken } from '../../lib/api';
import { freshness } from '../../lib/sensors';
import { useNow } from '../../lib/hooks';
import AppHeader, { BottomNav } from '../../components/AppHeader';
import HomeView from '../../components/HomeView';
import ExploreView from '../../components/ExploreView';
import LearnView from '../../components/LearnView';
import SettingsPanel from '../../components/SettingsPanel';
import Lumi from '../../components/Lumi';

const LATEST_EVERY_MS  = 15 * 1000;
const SUMMARY_EVERY_MS = 2 * 60 * 1000;
const HISTORY_EVERY_MS = 60 * 1000;

export default function DevicePage() {
  const router = useRouter();
  const { id } = router.query;
  const now = useNow(15000);

  const [tab,       setTab]       = useState('home');
  const [device,    setDevice]    = useState(null);
  const [latest,    setLatest]    = useState(null);
  const [summary,   setSummary]   = useState(null);
  const [summaryStatus, setSummaryStatus] = useState('loading');   // loading | ready | error
  const [history,   setHistory]   = useState([]);
  const [err,       setErr]       = useState('');
  const [netErr,    setNetErr]    = useState(false);                // refresh failed but we still have data
  const [focusKey,  setFocusKey]  = useState(null);
  const [focusAsk,  setFocusAsk]  = useState(false);

  const handleApiError = useCallback((e, hadData) => {
    if (e.status === 401) { router.push('/'); return; }
    if (hadData) setNetErr(true); else setErr(e.message);
  }, [router]);

  const loadLatest = useCallback(async () => {
    try {
      const { device, latest } = await api(`/api/devices/${id}/latest`);
      setDevice(device); setLatest(latest); setNetErr(false);
    } catch (e) { handleApiError(e, !!device); }
  }, [id, device, handleApiError]);

  const loadSummary = useCallback(async () => {
    try {
      setSummary(await api(`/api/devices/${id}/summary`));
      setSummaryStatus('ready');
    } catch (e) {
      if (e.status === 401) { router.push('/'); return; }
      setSummaryStatus(s => (s === 'ready' ? s : 'error'));   // keep older data if we have it
    }
  }, [id, router]);

  const loadHistory = useCallback(async () => {
    try {
      const { readings } = await api(`/api/devices/${id}/history?limit=500`);
      setHistory(readings);
    } catch (e) { handleApiError(e, true); }
  }, [id, handleApiError]);

  useEffect(() => {
    if (!id) return;
    loadLatest();
    const i = setInterval(loadLatest, LATEST_EVERY_MS);
    return () => clearInterval(i);
  }, [id]);                                                        // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!id) return;
    loadSummary();
    const i = setInterval(loadSummary, SUMMARY_EVERY_MS);
    return () => clearInterval(i);
  }, [id]);                                                        // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!id || tab !== 'explore') return;
    loadHistory();
    const i = setInterval(loadHistory, HISTORY_EVERY_MS);
    return () => clearInterval(i);
  }, [id, tab]);                                                   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!focusKey && !focusAsk) window.scrollTo({ top: 0 });
  }, [tab]);                                                       // eslint-disable-line react-hooks/exhaustive-deps

  const fresh = freshness(latest?.ts, now);
  const signOut = () => { setToken(null); router.push('/'); };

  if (err) return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-card">
        <Lumi mood="offline" size={110} className="mx-auto" />
        <p className="mt-2 font-extrabold text-ink">{err}</p>
        <Link href="/dashboard" className="mt-3 inline-block font-extrabold text-signal underline">Back to my stations</Link>
      </div>
    </div>
  );

  if (!device) return (
    <div className="grid min-h-screen place-items-center">
      <div className="text-center">
        <Lumi mood="warming" size={130} className="mx-auto" />
        <p className="mt-2 text-lg font-extrabold text-white/90">Loading…</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <AppHeader
        tab={tab} setTab={setTab}
        locationName={device.locationName || device.deviceId}
        fresh={fresh} pingKey={latest?.ts}
        onSignOut={signOut}
      />

      {netErr && (
        <div role="status" className="mx-auto mt-3 max-w-[1320px] px-4 md:px-6">
          <p className="rounded-2xl bg-amber-300 px-4 py-2 text-sm font-extrabold text-ink">
            Can't reach the server right now. Showing the last data we received.
          </p>
        </div>
      )}

      <main>
        {tab === 'home' && (
          <HomeView
            latest={latest} summary={summary} summaryStatus={summaryStatus}
            fresh={fresh} now={now}
            onExplore={(key) => { setFocusKey(key); setTab('explore'); }}
            onAsk={() => { setFocusAsk(true); setTab('learn'); }}
          />
        )}

        {tab === 'explore' && (
          <ExploreView history={history} device={device} focusKey={focusKey} onFocusDone={() => setFocusKey(null)} />
        )}

        {tab === 'learn' && (
          <LearnView
            deviceId={id} deviceLabel={device.locationName || device.deviceId}
            focusAsk={focusAsk} onFocusDone={() => setFocusAsk(false)}
          />
        )}

        {tab === 'settings' && (
          <div className="mx-auto w-full max-w-[760px] px-4 pb-32 pt-5 md:px-6 md:pb-10">
            <div className="overflow-hidden rounded-[24px] bg-white shadow-card">
              <SettingsPanel deviceId={id} device={device} onSaved={loadLatest} />
            </div>
            <button onClick={signOut} className="mx-auto mt-4 block rounded-full border-2 border-sky-300/70 px-5 py-2 text-base font-extrabold text-white hover:bg-white/15 lg:hidden">Sign out</button>
            <p className="mt-3 text-center text-xs font-bold text-white/60">Device ID: {device.deviceId || '(waiting for first connect)'}</p>
          </div>
        )}
      </main>

      <BottomNav tab={tab} setTab={setTab} />
    </div>
  );
}

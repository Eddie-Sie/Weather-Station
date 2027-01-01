import { useState } from 'react';
import { api } from '../lib/api';

export default function SettingsPanel({ deviceId, device, onSaved }) {
  const [locationName, setLocationName] = useState(device.locationName || '');
  const [lat,          setLat]          = useState(device.latitude  != null ? String(device.latitude)  : '');
  const [lon,          setLon]          = useState(device.longitude != null ? String(device.longitude) : '');
  const [geoStatus,    setGeoStatus]    = useState('');
  const [saving,       setSaving]       = useState(false);
  const [saved,        setSaved]        = useState(false);
  const [err,          setErr]          = useState('');

  async function useMyLocation() {
    if (!navigator.geolocation) { setGeoStatus('error:Geolocation is not supported by this browser.'); return; }
    if (navigator.permissions) {
      try {
        const perm = await navigator.permissions.query({ name: 'geolocation' });
        if (perm.state === 'denied') {
          setGeoStatus("error:Location access is blocked. Click the 🔒 lock icon in your browser's address bar → Site settings → Location → Allow, then refresh and try again.");
          return;
        }
      } catch (_) {}
    }
    setGeoStatus('loading:Getting your location…');
    navigator.geolocation.getCurrentPosition(
      pos => { setLat(pos.coords.latitude.toFixed(6)); setLon(pos.coords.longitude.toFixed(6)); setGeoStatus('success:Location filled in — click Save to store it.'); },
      error => {
        const msgs = {
          1: "error:Location access was denied. Click the 🔒 lock icon → Site settings → Location → Allow, then refresh.",
          2: "error:Your device couldn't determine its position. Make sure location services are enabled.",
          3: 'error:Timed out waiting for location. Try moving to an area with better signal.',
        };
        setGeoStatus(msgs[error.code] || 'error:Could not get location: ' + error.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true); setErr(''); setSaved(false);
    try {
      await api(`/api/devices/${deviceId}`, {
        method: 'PATCH',
        body: { locationName, latitude: lat !== '' ? parseFloat(lat) : null, longitude: lon !== '' ? parseFloat(lon) : null },
      });
      setSaved(true);
      onSaved();
    } catch (e) { setErr(e.message); }
    setSaving(false);
  }

  const inputStyle = { border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.55rem 0.75rem', width: '100%', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem', color: '#374151' };

  return (
    <div style={{ padding: '1.5rem' }}>
      <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.25rem', color: '#0f172a' }}>Device settings</h2>
      <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', maxWidth: '460px' }}>

        <div>
          <label style={labelStyle}>Location name</label>
          <input style={inputStyle} value={locationName}
            onChange={e => setLocationName(e.target.value)} placeholder="e.g. Community Center Kumasi" />
        </div>

        <div>
          <label style={labelStyle}>GPS coordinates</label>
          <p style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '0.5rem' }}>
            Used by the AI assistant to fetch local weather forecasts.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <input style={{ ...inputStyle, width: '50%' }} placeholder="Latitude  (e.g. 6.6885)"  value={lat} onChange={e => setLat(e.target.value)} />
            <input style={{ ...inputStyle, width: '50%' }} placeholder="Longitude (e.g. -1.6244)" value={lon} onChange={e => setLon(e.target.value)} />
          </div>
          <button type="button" onClick={useMyLocation} style={{ fontSize: '0.82rem', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.4rem 0.9rem', cursor: 'pointer' }}>
            📍 Use my location
          </button>
          {geoStatus && (() => {
            const [type, ...rest] = geoStatus.split(':');
            const msg = rest.join(':');
            const col = { error: '#dc2626', success: '#16a34a', loading: '#64748b' }[type] || '#64748b';
            const bg  = { error: '#fef2f2', success: '#f0fdf4', loading: 'transparent' }[type] || 'transparent';
            return <p style={{ fontSize: '0.76rem', marginTop: '0.4rem', color: col, background: bg, borderRadius: '6px', padding: bg !== 'transparent' ? '0.3rem 0.6rem' : 0 }}>{msg}</p>;
          })()}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button disabled={saving} style={{
            background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '10px',
            padding: '0.55rem 1.4rem', fontWeight: 700, fontSize: '0.88rem', cursor: saving ? 'default' : 'pointer', opacity: saving ? 0.6 : 1,
          }}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          {saved && <span style={{ color: '#16a34a', fontSize: '0.85rem', fontWeight: 600 }}>Saved ✓</span>}
          {err   && <span style={{ color: '#dc2626', fontSize: '0.85rem' }}>{err}</span>}
        </div>
      </form>
    </div>
  );
}

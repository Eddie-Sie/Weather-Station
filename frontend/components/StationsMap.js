import { useEffect, useRef } from 'react';
import L from 'leaflet';

const FRESH_MS = 20 * 60 * 1000;   // same "reporting" window as the device page

function pinIcon(online) {
  const c = online ? '#22c55e' : '#94a3b8';
  return L.divIcon({
    className: '',
    iconSize: [28, 36],
    iconAnchor: [14, 34],
    popupAnchor: [0, -30],
    html: `<svg width="28" height="36" viewBox="0 0 28 36" aria-hidden="true">
      <path d="M14 1C7 1 2 6.4 2 13c0 9 12 21 12 21s12-12 12-21C26 6.4 21 1 14 1z" fill="${c}" stroke="#0c2247" stroke-width="2"/>
      <circle cx="14" cy="13" r="5" fill="#fff"/></svg>`,
  });
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

// Admin-only map of every station that has saved coordinates. Pins come straight
// from the stored devices, so a deleted device disappears on the next load.
export default function StationsMap({ devices, height = 380 }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);

  useEffect(() => {
    map.current = L.map(el.current, { scrollWheelZoom: false }).setView([39, -77], 6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map.current);
    layer.current = L.layerGroup().addTo(map.current);
    return () => { map.current.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    if (!map.current) return;
    layer.current.clearLayers();
    const pts = [];
    for (const d of devices) {
      if (typeof d.latitude !== 'number' || typeof d.longitude !== 'number') continue;
      const online = d.lastSeenAt && Date.now() - new Date(d.lastSeenAt).getTime() <= FRESH_MS;
      const seen = d.lastSeenAt ? new Date(d.lastSeenAt).toLocaleString() : 'never';
      L.marker([d.latitude, d.longitude], { icon: pinIcon(online), title: d.locationName || d.deviceId || '' })
        .bindPopup(`<strong>${esc(d.locationName || '(unnamed)')}</strong><br>${esc(d.deviceId || '(unpaired)')}<br>${online ? 'Reporting now' : 'Last seen: ' + esc(seen)}<br><a href="/device/${esc(d._id)}">Open station</a>`)
        .addTo(layer.current);
      pts.push([d.latitude, d.longitude]);
    }
    if (pts.length === 1) map.current.setView(pts[0], 12);
    else if (pts.length > 1) map.current.fitBounds(pts, { padding: [40, 40], maxZoom: 13 });
  }, [devices]);

  const placed = devices.filter(d => typeof d.latitude === 'number' && typeof d.longitude === 'number').length;
  return (
    <div className="mb-5">
      <div ref={el} style={{ height }} className="overflow-hidden rounded-xl shadow" />
      <p className="mt-2 text-xs font-bold text-white/70">
        {placed} of {devices.length} stations have coordinates. Add them in a station's Settings to show a pin. Admin view only.
      </p>
    </div>
  );
}

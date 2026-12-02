'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';

/** Bản đồ định vị nhỏ cho một hồ sơ: một ghim, nền OSM ngả giấy; tải Leaflet khi khung sắp lọt vào màn hình. */
export function LocatorMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'idle' | 'ready' | 'failed'>('idle');
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: { remove(): void } | null = null;
    let cancelled = false;
    const mount = async () => {
      try {
        const L = (await import('leaflet')).default;
        if (cancelled) return;
        const host = document.createElement('div');
        host.style.cssText = 'position:absolute;inset:0';
        el.appendChild(host);
        const m = L.map(host, { center: [lat, lng], zoom: 11, scrollWheelZoom: false, zoomControl: true, attributionControl: true });
        m.attributionControl.setPrefix(false);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
        L.marker([lat, lng], {
          icon: L.divIcon({ className: 'lm-icon', html: '<span class="lm-pin"><b></b></span>', iconSize: [28, 36], iconAnchor: [14, 34] }),
          keyboard: false, title: label,
        }).addTo(m);
        L.circle([lat, lng], { radius: 1600, color: '#8A3A1C', weight: 1, opacity: .5, fillColor: '#8A3A1C', fillOpacity: .06, dashArray: '3 5' }).addTo(m);
        map = m;
        setState('ready');
      } catch {
        if (!cancelled) setState('failed');
      }
    };
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); mount(); }
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => { cancelled = true; io.disconnect(); map?.remove(); el.innerHTML = ''; };
  }, [lat, lng, label]);
  return (
    <div className="lm" data-state={state}>
      <div className="lm-map" ref={ref} role="img" aria-label={`Bản đồ vị trí: ${label}`} />
      {state === 'failed' && <p className="lm-note">Chưa tải được bản đồ. Tọa độ: {lat.toFixed(4)}, {lng.toFixed(4)}.</p>}
    </div>
  );
}

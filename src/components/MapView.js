import React, {  useRef, useState } from 'react';
import { Spin } from 'antd';

const loadScript = (src) =>
    new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) return resolve();
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.defer = true;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
    });

export default function MapView({ places = [] }) {
    const mapRef = useRef(null);
    const containerRef = useRef(null);
    const markersRef = useRef([]);
    const [loading, setLoading] = useState(false);



    const FallbackMap = () => {
        if (!places || places.length === 0) {
            return <div style={{ padding: 16 }}>No places to show.</div>;
        }

        // compute bounds
        const lats = places.filter(p => p.location).map(p => p.location.lat);
        const lngs = places.filter(p => p.location).map(p => p.location.lng);
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);

        const pad = 0.02; // small padding
        const latSpan = Math.max(0.0001, (maxLat - minLat) || pad);
        const lngSpan = Math.max(0.0001, (maxLng - minLng) || pad);

        const width = 800;
        const height = 400;

        const project = (lat, lng) => {
            const x = ((lng - minLng) / lngSpan) * width;
            const y = ((maxLat - lat) / latSpan) * height; // invert y so north is up
            return { x, y };
        };

        return (
            <div style={{ width: '100%', height: 400, position: 'relative', background: '#e6f2ff', borderRadius: 6, overflow: 'hidden' }}>
                {/* simple grid / background */}
                <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#f8fbff" />
                            <stop offset="100%" stopColor="#e6f2ff" />
                        </linearGradient>
                    </defs>
                    <rect x="0" y="0" width={width} height={height} fill="url(#g)" />
                </svg>

                {places.map((p, i) => {
                    if (!p.location) return null;
                    const { x, y } = project(p.location.lat, p.location.lng);
                    return (
                        <div
                            key={p.id || p.place_id || i}
                            title={p.name}
                            style={{
                                position: 'absolute',
                                left: `calc(${(x / width) * 100}% - 10px)`,
                                top: `calc(${(y / height) * 100}% - 20px)`,
                                pointerEvents: 'auto',
                            }}
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{
                                    width: 14,
                                    height: 14,
                                    background: '#d00',
                                    borderRadius: '50%',
                                    boxShadow: '0 0 4px rgba(0,0,0,0.3)',
                                }} />
                                <div style={{
                                    marginTop: 6,
                                    background: 'rgba(255,255,255,0.95)',
                                    padding: '6px 8px',
                                    borderRadius: 4,
                                    boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
                                    fontSize: 12,
                                    whiteSpace: 'nowrap',
                                }}>
                                    <strong style={{ display: 'block' }}>{p.name}</strong>
                                    <span style={{ display: 'block', color: '#444' }}>{p.address || ''}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div style={{ height: 400, position: 'relative' }}>
            {loading && (
                <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
                    <Spin />
                </div>
            )}


                <FallbackMap />

                <div style={{ position: 'absolute', right: 8, bottom: 8, background: 'rgba(255,255,255,0.95)', padding: 6, borderRadius: 4, fontSize: 12 }}>
                    No Google Maps API key — showing fallback map.
                </div>
        </div>
    );
}
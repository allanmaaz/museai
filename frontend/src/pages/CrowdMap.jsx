import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3001/api';

const FLOOR_PLAN = {
    width: 500,
    height: 360,
    exhibits: [
        { id: 1, name: 'Grand Atrium', x: 180, y: 150, w: 140, h: 80 },
        { id: 2, name: 'Dino Wing', x: 360, y: 40, w: 120, h: 90 },
        { id: 3, name: 'Modern Art', x: 20, y: 40, w: 120, h: 80 },
        { id: 4, name: 'Sculpture Garden', x: 180, y: 270, w: 140, h: 70 },
        { id: 5, name: 'Science Lab', x: 360, y: 170, w: 120, h: 80 },
        { id: 6, name: 'Ancient Egypt', x: 20, y: 160, w: 120, h: 80 },
        { id: 7, name: 'Space Odyssey', x: 360, y: 280, w: 120, h: 70 },
        { id: 8, name: 'Photo Hall', x: 20, y: 270, w: 120, h: 70 },
    ]
};

function crowdColor(pct, isOpen) {
    if (!isOpen) return '#334155';
    if (pct < 40) return '#10b981';
    if (pct < 70) return '#f59e0b';
    return '#ef4444';
}

export default function CrowdMap() {
    const [exhibits, setExhibits] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [selected, setSelected] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(null);
    const [view, setView] = useState('map'); // 'map' | 'list'
    const navigate = useNavigate();

    async function load() {
        try {
            const { data } = await axios.get(`${API}/crowd/heatmap`);
            setExhibits(data.exhibits);
            setSuggestions(data.suggestions);
            setLastUpdate(new Date());
        } catch {
            // Fallback mock data
            const mock = [
                { id: 1, name: 'Grand Atrium', category: 'History', current_occupancy: 32, max_capacity: 50, is_open: true },
                { id: 2, name: 'Dino Wing', category: 'Science', current_occupancy: 18, max_capacity: 25, is_open: true },
                { id: 3, name: 'Modern Art Gallery', category: 'Modern Art', current_occupancy: 6, max_capacity: 20, is_open: true },
                { id: 4, name: 'Sculpture Garden', category: 'Classical', current_occupancy: 15, max_capacity: 60, is_open: true },
                { id: 5, name: 'Science Lab', category: 'Interactive', current_occupancy: 17, max_capacity: 20, is_open: true },
                { id: 6, name: 'Ancient Egypt', category: 'History', current_occupancy: 22, max_capacity: 30, is_open: true },
                { id: 7, name: 'Space Odyssey', category: 'Science', current_occupancy: 8, max_capacity: 25, is_open: true },
                { id: 8, name: 'Photo Hall', category: 'Modern Art', current_occupancy: 4, max_capacity: 15, is_open: false },
            ].map(e => ({ ...e, occupancyPercent: Math.round((e.current_occupancy / e.max_capacity) * 100), crowd: { color: crowdColor(Math.round((e.current_occupancy / e.max_capacity) * 100), e.is_open), label: !e.is_open ? 'Closed' : e.current_occupancy / e.max_capacity < 0.4 ? 'Quiet' : e.current_occupancy / e.max_capacity < 0.7 ? 'Moderate' : 'Busy' } }));
            setExhibits(mock);
            setSuggestions(mock.filter(e => e.is_open).sort((a, b) => a.occupancyPercent - b.occupancyPercent).slice(0, 3).map(e => ({ id: e.id, name: e.name, message: `${e.name} is ${e.crowd.label} (${e.current_occupancy}/${e.max_capacity})`, color: e.crowd.color })));
            setLastUpdate(new Date());
        }
    }

    useEffect(() => {
        load();
        const interval = setInterval(load, 10000);
        return () => clearInterval(interval);
    }, []);

    const selectedExhibit = selected ? exhibits.find(e => e.id === selected) : null;

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', animation: 'fadeInUp 0.5s ease' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>
                        🗺️ <span className="gradient-text">Live Crowd Map</span>
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                        Real-time occupancy · Updates every 10s
                        {lastUpdate && <span style={{ marginLeft: '8px', color: 'var(--text-muted)' }}>Last updated {lastUpdate.toLocaleTimeString()}</span>}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {['map', 'list'].map(v => (
                        <button key={v} onClick={() => setView(v)}
                            style={{
                                padding: '8px 16px', borderRadius: '10px', cursor: 'pointer', fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.82rem',
                                background: view === v ? 'var(--teal)' : 'var(--bg-card)',
                                color: view === v ? '#080c18' : 'var(--text-secondary)',
                                border: `1px solid ${view === v ? 'var(--teal)' : 'var(--border)'}`,
                                transition: 'var(--transition)'
                            }}>{v === 'map' ? '🗺 Floor Plan' : '📋 List View'}</button>
                    ))}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }}>
                {/* Main content */}
                <div>
                    {/* Legend */}
                    <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', border: '1px solid var(--border)' }}>
                        {[{ label: 'Quiet (< 40%)', color: '#10b981' }, { label: 'Moderate (40-70%)', color: '#f59e0b' }, { label: 'Busy (> 70%)', color: '#ef4444' }, { label: 'Closed', color: '#334155' }].map(l => (
                            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: l.color }} />
                                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{l.label}</span>
                            </div>
                        ))}
                    </div>

                    {view === 'map' ? (
                        /* SVG Floor Plan */
                        <div className="glass-card" style={{ padding: '16px', overflow: 'hidden' }}>
                            <svg viewBox={`0 0 ${FLOOR_PLAN.width} ${FLOOR_PLAN.height}`} style={{ width: '100%', height: 'auto' }}>
                                {/* Background grid */}
                                <defs>
                                    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
                                    </pattern>
                                </defs>
                                <rect width={FLOOR_PLAN.width} height={FLOOR_PLAN.height} fill="url(#grid)" />

                                {/* Corridors */}
                                <rect x="140" y="0" width="220" height={FLOOR_PLAN.height} fill="rgba(255,255,255,0.03)" rx="4" />
                                <rect x="0" y="130" width={FLOOR_PLAN.width} height="100" fill="rgba(255,255,255,0.02)" />
                                <text x={FLOOR_PLAN.width / 2} y={FLOOR_PLAN.height - 8} textAnchor="middle" fill="rgba(255,255,255,0.2)" fontSize="10">Main Corridor</text>

                                {FLOOR_PLAN.exhibits.map(fp => {
                                    const ex = exhibits.find(e => e.id === fp.id);
                                    if (!ex) return null;
                                    const pct = ex.occupancyPercent || 0;
                                    const color = crowdColor(pct, ex.is_open);
                                    const isSelected = selected === fp.id;
                                    return (
                                        <g key={fp.id} className="map-exhibit-node" onClick={() => setSelected(isSelected ? null : fp.id)}>
                                            {/* Glow when selected */}
                                            {isSelected && <rect x={fp.x - 3} y={fp.y - 3} width={fp.w + 6} height={fp.h + 6} rx="10" fill="none" stroke={color} strokeWidth="2" opacity={0.6} />}

                                            {/* Main box */}
                                            <rect x={fp.x} y={fp.y} width={fp.w} height={fp.h} rx="8"
                                                fill={`${color}20`}
                                                stroke={isSelected ? color : `${color}60`}
                                                strokeWidth={isSelected ? 2 : 1}
                                            />

                                            {/* Fill bar */}
                                            <rect x={fp.x + 4} y={fp.y + fp.h - 10} width={Math.max(0, (fp.w - 8) * pct / 100)} height={6} rx="3" fill={color} opacity="0.7" />
                                            <rect x={fp.x + 4} y={fp.y + fp.h - 10} width={fp.w - 8} height={6} rx="3" fill="none" stroke={`${color}40`} strokeWidth="1" />

                                            {/* Label */}
                                            <text x={fp.x + fp.w / 2} y={fp.y + fp.h / 2 - 6} textAnchor="middle" fill="white" fontSize="10" fontFamily="Outfit" fontWeight="600" opacity={ex.is_open ? 1 : 0.4}>
                                                {fp.name.split(' ').slice(0, 2).join(' ')}
                                            </text>

                                            {/* Percentage */}
                                            <text x={fp.x + fp.w / 2} y={fp.y + fp.h / 2 + 8} textAnchor="middle" fill={color} fontSize="11" fontFamily="Outfit" fontWeight="700">
                                                {ex.is_open ? `${pct}%` : 'Closed'}
                                            </text>
                                        </g>
                                    );
                                })}
                            </svg>
                        </div>
                    ) : (
                        /* List view */
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {exhibits.map(ex => (
                                <div key={ex.id}
                                    onClick={() => setSelected(selected === ex.id ? null : ex.id)}
                                    className="glass-card" style={{ padding: '16px', cursor: 'pointer', opacity: ex.is_open ? 1 : 0.5 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                        <div>
                                            <h3 style={{ fontSize: '0.97rem', marginBottom: '2px' }}>{ex.name}</h3>
                                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{ex.category} · {ex.floor}</p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <span className={`badge badge-${ex.is_open ? (ex.occupancyPercent < 40 ? 'quiet' : ex.occupancyPercent < 70 ? 'moderate' : 'crowded') : 'closed'}`}>
                                                {ex.is_open ? ex.crowd?.label || ex.occupancyPercent + '%' : 'Closed'}
                                            </span>
                                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>{ex.current_occupancy}/{ex.max_capacity} visitors</p>
                                        </div>
                                    </div>
                                    <div className="progress-bar">
                                        <div className="progress-fill" style={{ width: `${ex.occupancyPercent}%`, background: ex.crowd?.color || '#10b981' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right panel */}
                <div>
                    {/* Selected exhibit panel */}
                    {selectedExhibit ? (
                        <div className="glass-card" style={{ padding: '20px', marginBottom: '16px', animation: 'bounce-in 0.3s ease' }}>
                            <h3 style={{ marginBottom: '4px', fontSize: '1rem' }}>{selectedExhibit.name}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: '16px' }}>{selectedExhibit.category}</p>
                            <div style={{ display: 'flex', justify: 'space-between', gap: '8px', marginBottom: '14px' }}>
                                <div style={{ flex: 1, background: 'var(--bg-card)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                                    <p style={{ fontWeight: 800, fontSize: '1.2rem', color: selectedExhibit.crowd?.color }}>{selectedExhibit.occupancyPercent}%</p>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Occupied</p>
                                </div>
                                <div style={{ flex: 1, background: 'var(--bg-card)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                                    <p style={{ fontWeight: 800, fontSize: '1.2rem' }}>{selectedExhibit.max_capacity - selectedExhibit.current_occupancy}</p>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Free Spots</p>
                                </div>
                            </div>
                            <div className="progress-bar" style={{ marginBottom: '12px' }}>
                                <div className="progress-fill" style={{ width: `${selectedExhibit.occupancyPercent}%`, background: selectedExhibit.crowd?.color }} />
                            </div>
                            <button onClick={() => navigate('/route')} className="btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: '0.85rem' }}>
                                🧭 Add to Route
                            </button>
                        </div>
                    ) : (
                        <div className="glass-card" style={{ padding: '20px', marginBottom: '16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                            <p style={{ fontSize: '1.5rem', marginBottom: '8px' }}>👆</p>
                            <p style={{ fontSize: '0.85rem' }}>Click an exhibit to see details</p>
                        </div>
                    )}

                    {/* Smart suggestions */}
                    <div className="glass-card" style={{ padding: '20px' }}>
                        <h3 style={{ fontSize: '0.92rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ background: 'var(--teal-dim)', border: '1px solid var(--border-glow)', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>💡</span>
                            Best Spots Right Now
                        </h3>
                        {suggestions.map((s, i) => (
                            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', borderRadius: '10px', background: 'var(--bg-card)', marginBottom: '8px' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: s.color, flexShrink: 0, boxShadow: `0 0 6px ${s.color}` }} />
                                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', flex: 1 }}>{s.message}</p>
                            </div>
                        ))}
                        <button onClick={() => navigate('/route')} className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '12px', fontSize: '0.85rem' }}>
                            🧭 Plan Smart Route
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

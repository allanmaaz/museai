import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3001/api';

const INTEREST_OPTIONS = [
    { id: 'History', icon: '🏺', label: 'History' },
    { id: 'Science', icon: '🔬', label: 'Science' },
    { id: 'Modern Art', icon: '🎨', label: 'Modern Art' },
    { id: 'Classical Art', icon: '🏛️', label: 'Classical Art' },
    { id: 'Interactive', icon: '🧪', label: 'Interactive' },
];

const TIME_OPTIONS = [
    { value: 60, label: '1 Hour', icon: '⚡' },
    { value: 120, label: '2 Hours', icon: '🌟' },
    { value: 180, label: '3 Hours', icon: '🌍' },
    { value: 300, label: 'Full Day', icon: '🏆' },
];

export default function MyRoute() {
    const [interests, setInterests] = useState([]);
    const [timeMinutes, setTimeMinutes] = useState(120);
    const [route, setRoute] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeStep, setActiveStep] = useState(null);
    const navigate = useNavigate();

    const toggleInterest = (id) => {
        setInterests(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const generateRoute = async () => {
        setLoading(true);
        try {
            const { data } = await axios.post(`${API}/route/generate`, { interests, timeMinutes });
            setRoute(data);
        } catch {
            // Fallback mock route
            const mockRoute = [
                { id: 3, name: 'Modern Art Gallery', category: 'Modern Art', duration_minutes: 25, walkMinutes: 0, current_occupancy: 6, max_capacity: 20, occupancyPercent: 30, crowdLevel: 'quiet', crowdColor: '#10b981', crowdLabel: 'Quiet', floor: 'First', description: 'Contemporary masterpieces' },
                { id: 7, name: 'Space Odyssey', category: 'Science', duration_minutes: 35, walkMinutes: 5, current_occupancy: 8, max_capacity: 25, occupancyPercent: 32, crowdLevel: 'quiet', crowdColor: '#10b981', crowdLabel: 'Quiet', floor: 'Second', description: 'NASA-partnered space exhibit' },
                { id: 4, name: 'Sculpture Garden', category: 'Classical Art', duration_minutes: 20, walkMinutes: 5, current_occupancy: 15, max_capacity: 60, occupancyPercent: 25, crowdLevel: 'quiet', crowdColor: '#10b981', crowdLabel: 'Quiet', floor: 'Outdoor', description: 'Marble sculptures outdoors' },
                { id: 1, name: 'Grand Atrium', category: 'History', duration_minutes: 15, walkMinutes: 5, current_occupancy: 32, max_capacity: 50, occupancyPercent: 64, crowdLevel: 'moderate', crowdColor: '#f59e0b', crowdLabel: 'Moderate', floor: 'Ground', description: '200-year heritage showcase' },
            ].filter((ex, i) => interests.length === 0 || interests.includes(ex.category));
            const total = mockRoute.reduce((s, e) => s + e.duration_minutes + e.walkMinutes, 0);
            setRoute({ route: mockRoute, totalTimeMinutes: total, totalExhibits: mockRoute.length, interests });
        } finally {
            setLoading(false);
        }
    };

    if (route) {
        return (
            <div style={{ maxWidth: '680px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', animation: 'fadeInUp 0.5s ease' }}>
                    <div>
                        <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>🧭 <span className="gradient-text">Your Museum Route</span></h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                            {route.totalExhibits} exhibits · ~{route.totalTimeMinutes} min · Optimized for low crowds
                        </p>
                    </div>
                    <button onClick={() => setRoute(null)} className="btn-secondary" style={{ fontSize: '0.82rem' }}>
                        ✏️ Edit Preferences
                    </button>
                </div>

                {/* Summary bar */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                    {[
                        { label: 'Exhibits', value: route.totalExhibits, icon: '🏛️' },
                        { label: 'Total Time', value: `${route.totalTimeMinutes} min`, icon: '⏱️' },
                        { label: 'Avg Crowd', value: 'Low', icon: '👥' },
                    ].map(s => (
                        <div key={s.label} className="glass-card" style={{ flex: 1, padding: '14px', textAlign: 'center' }}>
                            <div style={{ fontSize: '1.3rem', marginBottom: '4px' }}>{s.icon}</div>
                            <div style={{ fontWeight: 800, fontSize: '1.05rem', fontFamily: 'Outfit' }}>{s.value}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Route steps */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                    {route.route.map((ex, i) => (
                        <div key={ex.id} style={{ animation: `fadeInUp ${0.1 + i * 0.1}s ease both` }}>
                            {/* Walk connector */}
                            {ex.walkMinutes > 0 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 0 8px 24px' }}>
                                    <div style={{ width: '2px', height: '32px', background: 'var(--border)', borderRadius: '1px', marginLeft: '-1px' }} />
                                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>🚶 {ex.walkMinutes} min walk</span>
                                </div>
                            )}

                            {/* Exhibit card */}
                            <div
                                onClick={() => setActiveStep(activeStep === i ? null : i)}
                                className="glass-card"
                                style={{
                                    padding: '18px', cursor: 'pointer',
                                    borderColor: activeStep === i ? 'var(--teal)' : 'var(--border)',
                                    background: activeStep === i ? 'rgba(0,212,255,0.05)' : 'var(--bg-card)'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                        {/* Step number */}
                                        <div style={{
                                            width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                                            background: i === 0 ? 'var(--teal)' : 'var(--bg-card-hover)',
                                            border: `2px solid ${i === 0 ? 'var(--teal)' : 'var(--border)'}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: i === 0 ? '#080c18' : 'var(--text-secondary)',
                                            fontWeight: 800, fontSize: '0.9rem', fontFamily: 'Outfit'
                                        }}>{i + 1}</div>
                                        <div>
                                            <h3 style={{ fontSize: '0.97rem', marginBottom: '3px' }}>{ex.name}</h3>
                                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{ex.category} · {ex.floor} Floor</p>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <span className={`badge badge-${ex.crowdLevel}`} style={{ marginBottom: '4px', display: 'block' }}>
                                            {ex.crowdLabel}
                                        </span>
                                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>~{ex.duration_minutes} min</p>
                                    </div>
                                </div>

                                {/* Expanded detail */}
                                {activeStep === i && (
                                    <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)', animation: 'fadeInUp 0.2s ease' }}>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>{ex.description}</p>
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <div style={{ flex: 1 }}>
                                                <div className="progress-bar">
                                                    <div className="progress-fill" style={{ width: `${ex.occupancyPercent}%`, background: ex.crowdColor }} />
                                                </div>
                                                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                                    {ex.current_occupancy}/{ex.max_capacity} visitors now
                                                </p>
                                            </div>
                                            <button onClick={(e) => { e.stopPropagation(); navigate('/crowd'); }} className="btn-ghost" style={{ fontSize: '0.78rem', padding: '4px 10px' }}>
                                                📍 See on Map
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bottom actions */}
                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                    <button onClick={() => navigate('/')} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                        🎟️ Book Tickets for This Visit
                    </button>
                    <button onClick={() => navigate('/crowd')} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                        🗺️ Live Map
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: '32px', animation: 'fadeInUp 0.5s ease' }}>
                <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>🧭 <span className="gradient-text">Plan My Route</span></h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Tell me your interests and I'll build a crowd-optimized museum tour.</p>
            </div>

            {/* Interests */}
            <div className="glass-card" style={{ padding: '24px', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '1rem', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    ❤️ What do you love?
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>Select all that apply</span>
                </h2>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Choose 0+ — leaving empty shows everything</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {INTEREST_OPTIONS.map(opt => {
                        const sel = interests.includes(opt.id);
                        return (
                            <button key={opt.id} onClick={() => toggleInterest(opt.id)}
                                style={{
                                    padding: '12px 18px', borderRadius: '12px', cursor: 'pointer',
                                    fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.88rem',
                                    border: `1px solid ${sel ? 'var(--teal)' : 'var(--border)'}`,
                                    background: sel ? 'var(--teal-dim)' : 'var(--bg-card)',
                                    color: sel ? 'var(--teal)' : 'var(--text-secondary)',
                                    transition: 'var(--transition)',
                                    display: 'flex', alignItems: 'center', gap: '8px'
                                }}>
                                <span>{opt.icon}</span>
                                {opt.label}
                                {sel && <span style={{ marginLeft: '2px' }}>✓</span>}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Time */}
            <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1rem', marginBottom: '16px' }}>⏱️ How much time do you have?</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                    {TIME_OPTIONS.map(opt => {
                        const sel = timeMinutes === opt.value;
                        return (
                            <button key={opt.value} onClick={() => setTimeMinutes(opt.value)}
                                style={{
                                    padding: '14px 8px', borderRadius: '12px', cursor: 'pointer',
                                    border: `1px solid ${sel ? 'var(--teal)' : 'var(--border)'}`,
                                    background: sel ? 'var(--teal-dim)' : 'var(--bg-card)',
                                    color: sel ? 'var(--teal)' : 'var(--text-secondary)',
                                    transition: 'var(--transition)', textAlign: 'center',
                                    fontFamily: 'Outfit', fontWeight: 600
                                }}>
                                <div style={{ fontSize: '1.3rem', marginBottom: '4px' }}>{opt.icon}</div>
                                <div style={{ fontSize: '0.82rem' }}>{opt.label}</div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Generate */}
            <button onClick={generateRoute} disabled={loading} className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '1rem' }}>
                {loading ? <><div className="spinner" />  Generating your route...</> : '✨ Generate My Personalized Route'}
            </button>

            {/* Info */}
            <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {['AI picks least crowded exhibits', 'Routes fit your exact time budget', 'Prioritizes your selected interests', 'Updates live as crowds shift'].map(tip => (
                    <div key={tip} style={{ padding: '12px', background: 'var(--bg-card)', borderRadius: '10px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ color: 'var(--teal)', fontSize: '0.85rem' }}>✓</span>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{tip}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

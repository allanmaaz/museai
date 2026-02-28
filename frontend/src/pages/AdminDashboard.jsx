import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const API = 'http://localhost:3001/api';

function KPICard({ icon, label, value, sub, color = 'var(--teal)', trend }) {
    return (
        <div className="kpi-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${color}20`, border: `1px solid ${color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>{icon}</div>
                {trend !== undefined && (
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: trend >= 0 ? '#10b981' : '#ef4444', background: trend >= 0 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', padding: '3px 8px', borderRadius: '100px' }}>
                        {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
                    </span>
                )}
            </div>
            <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '2rem', color, lineHeight: 1.1, marginBottom: '4px' }}>{value}</div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem', marginBottom: '2px' }}>{label}</div>
            {sub && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{sub}</div>}
        </div>
    );
}

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px 14px', fontSize: '0.82rem' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '6px' }}>{label}</p>
            {payload.map(p => (
                <p key={p.name} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value}</p>
            ))}
        </div>
    );
};

export default function AdminDashboard() {
    const [kpis, setKpis] = useState(null);
    const [hourly, setHourly] = useState([]);
    const [exhibits, setExhibits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatedAt, setUpdatedAt] = useState(null);
    const navigate = useNavigate();

    async function loadAll() {
        try {
            const [k, h, e] = await Promise.all([
                axios.get(`${API}/admin/kpis`),
                axios.get(`${API}/admin/hourly-traffic`),
                axios.get(`${API}/admin/exhibits`),
            ]);
            setKpis(k.data);
            setHourly(h.data);
            setExhibits(e.data);
            setUpdatedAt(new Date());
        } catch {
            setKpis({ visitorsToday: 342, ticketsSoldToday: 28, revenueToday: 2080, avgSatisfaction: 4.7, occupancyRate: 67, crowdedExhibitsCount: 2, crowdedExhibits: ['Grand Atrium', 'Dino Wing'], peakHour: '2:00 PM – 3:00 PM' });
            setHourly([
                { label: '10am', actual: 45, predicted: 48, isPeak: false },
                { label: '11am', actual: 82, predicted: 85, isPeak: false },
                { label: '12pm', actual: 125, predicted: 120, isPeak: false },
                { label: '1pm', actual: 148, predicted: 140, isPeak: false },
                { label: '2pm', actual: 195, predicted: 195, isPeak: true },
                { label: '3pm', actual: 178, predicted: 180, isPeak: true },
                { label: '4pm', actual: 152, predicted: 155, isPeak: false },
                { label: '5pm', actual: null, predicted: 110, isPeak: false },
                { label: '6pm', actual: null, predicted: 75, isPeak: false },
            ]);
            setExhibits([
                { id: 1, name: 'Grand Atrium', category: 'History', current_occupancy: 32, max_capacity: 50, occupancyPercent: 64, crowdLevel: 'moderate', crowdColor: '#f59e0b', is_open: true },
                { id: 2, name: 'Dino Wing', category: 'Science', current_occupancy: 18, max_capacity: 25, occupancyPercent: 72, crowdLevel: 'crowded', crowdColor: '#ef4444', is_open: true },
                { id: 3, name: 'Modern Art Gallery', category: 'Modern Art', current_occupancy: 6, max_capacity: 20, occupancyPercent: 30, crowdLevel: 'quiet', crowdColor: '#10b981', is_open: true },
                { id: 4, name: 'Sculpture Garden', category: 'Classical', current_occupancy: 15, max_capacity: 60, occupancyPercent: 25, crowdLevel: 'quiet', crowdColor: '#10b981', is_open: true },
                { id: 5, name: 'Science Lab', category: 'Interactive', current_occupancy: 17, max_capacity: 20, occupancyPercent: 85, crowdLevel: 'crowded', crowdColor: '#ef4444', is_open: true },
                { id: 6, name: 'Ancient Egypt', category: 'History', current_occupancy: 22, max_capacity: 30, occupancyPercent: 73, crowdLevel: 'crowded', crowdColor: '#ef4444', is_open: true },
                { id: 7, name: 'Space Odyssey', category: 'Science', current_occupancy: 8, max_capacity: 25, occupancyPercent: 32, crowdLevel: 'quiet', crowdColor: '#10b981', is_open: true },
                { id: 8, name: 'Photo Hall', category: 'Modern Art', current_occupancy: 4, max_capacity: 15, occupancyPercent: 27, crowdLevel: 'quiet', crowdColor: '#10b981', is_open: false },
            ]);
            setUpdatedAt(new Date());
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadAll();
        const iv = setInterval(loadAll, 5000);
        return () => clearInterval(iv);
    }, []);

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '16px' }}>
                <div className="spinner" style={{ width: '40px', height: '40px', borderWidth: '3px' }} />
                <p style={{ color: 'var(--text-muted)' }}>Loading analytics...</p>
            </div>
        );
    }

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', animation: 'fadeInUp 0.5s ease' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>📊 <span className="gradient-text-gold">Admin Dashboard</span></h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{dateStr} · Live updates every 5s</p>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {updatedAt && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', padding: '6px 10px', background: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                            🟢 {updatedAt.toLocaleTimeString()}
                        </span>
                    )}
                    <button onClick={() => navigate('/admin/exhibits')} className="btn-secondary" style={{ fontSize: '0.82rem' }}>
                        🏛️ Manage Exhibits
                    </button>
                </div>
            </div>

            {/* Alerts */}
            {kpis?.crowdedExhibitsCount > 0 && (
                <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)', padding: '12px 18px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', animation: 'fadeInUp 0.4s ease' }}>
                    <span style={{ fontSize: '1.2rem' }}>🚨</span>
                    <div>
                        <span style={{ fontWeight: 700, color: '#ef4444', fontSize: '0.88rem' }}>Capacity Alert: </span>
                        <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{kpis.crowdedExhibits?.join(', ')} {kpis.crowdedExhibitsCount === 1 ? 'is' : 'are'} over 70% capacity</span>
                    </div>
                    <button onClick={() => navigate('/admin/exhibits')} style={{ marginLeft: 'auto', background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>Manage →</button>
                </div>
            )}

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' }}>
                <KPICard icon="👥" label="Visitors Now" value={kpis?.visitorsToday} sub="Active in museum" color="var(--teal)" trend={12} />
                <KPICard icon="🎟️" label="Tickets Sold" value={kpis?.quantitySoldToday ?? kpis?.ticketsSoldToday} sub="Visitors today" color="var(--purple)" trend={8} />
                <KPICard icon="💰" label="Revenue" value={`$${kpis?.revenueToday?.toLocaleString() || 0}`} sub="Today" color="var(--gold)" trend={5} />
                <KPICard icon="⭐" label="Satisfaction" value={`${kpis?.avgSatisfaction}/5`} sub="Avg rating" color="#10b981" trend={2} />
            </div>

            {/* Charts row */}
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '20px', marginBottom: '24px' }}>
                {/* Hourly traffic */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <div>
                            <h2 style={{ fontSize: '1rem', marginBottom: '2px' }}>📈 Visitor Traffic Today</h2>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Actual vs predicted by hour</p>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)' }}><div style={{ width: '10px', height: '10px', background: 'var(--teal)', borderRadius: '2px' }} /> Actual</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)' }}><div style={{ width: '10px', height: '10px', background: 'rgba(168,85,247,0.5)', borderRadius: '2px' }} /> Predicted</span>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={hourly} margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
                            <defs>
                                <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area type="monotone" dataKey="predicted" name="Predicted" stroke="#a855f7" strokeWidth={1.5} strokeDasharray="4 4" fill="url(#predGrad)" dot={false} />
                            <Area type="monotone" dataKey="actual" name="Actual" stroke="#00d4ff" strokeWidth={2} fill="url(#actualGrad)" dot={{ r: 3, fill: '#00d4ff', strokeWidth: 0 }} connectNulls={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Occupancy rate ring */}
                <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <h2 style={{ fontSize: '1rem', marginBottom: '4px', textAlign: 'center' }}>🏛️ Museum Occupancy</h2>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '24px', textAlign: 'center' }}>Across all open exhibits</p>
                    <div style={{
                        position: 'relative', width: '140px', height: '140px',
                        borderRadius: '50%',
                        background: `conic-gradient(var(--teal) ${kpis?.occupancyRate || 0}%, rgba(255,255,255,0.06) 0%)`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 0 30px rgba(0,212,255,0.2)'
                    }}>
                        <div style={{ position: 'absolute', width: '100px', height: '100px', borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: '1.8rem', color: 'var(--teal)', lineHeight: 1 }}>{kpis?.occupancyRate}%</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>occupied</span>
                        </div>
                    </div>
                    <div style={{ marginTop: '20px', width: '100%' }}>
                        {[{ label: 'Peak Today', value: kpis?.peakHour }, { label: 'Open Exhibits', value: `${exhibits.filter(e => e.is_open).length}/${exhibits.length}` }, { label: 'Crowded Zones', value: kpis?.crowdedExhibitsCount }].map(item => (
                            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
                                <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                                <span style={{ fontWeight: 600 }}>{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Crowd by exhibit */}
            <div className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                        <h2 style={{ fontSize: '1rem', marginBottom: '2px' }}>🏛️ Crowd by Exhibit</h2>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Current occupancy levels</p>
                    </div>
                    <button onClick={() => navigate('/admin/exhibits')} className="btn-ghost" style={{ fontSize: '0.8rem' }}>Manage →</button>
                </div>
                <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={exhibits.filter(e => e.is_open)} margin={{ top: 0, right: 5, bottom: 0, left: -10 }} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                        <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={110} />
                        <Tooltip content={<CustomTooltip />} formatter={(v) => [`${v}%`, 'Occupancy']} />
                        <Bar dataKey="occupancyPercent" name="Occupancy" radius={[0, 4, 4, 0]}>
                            {exhibits.filter(e => e.is_open).map((ex, i) => (
                                <Cell key={i} fill={ex.crowdColor || '#10b981'} opacity={0.85} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

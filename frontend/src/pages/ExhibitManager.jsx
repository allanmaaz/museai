import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3001/api';

function EditModal({ exhibit, onSave, onClose }) {
    const [capacity, setCapacity] = useState(exhibit.max_capacity);
    const [name, setName] = useState(exhibit.name);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        await onSave(exhibit.id, { max_capacity: parseInt(capacity), name });
        setSaving(false);
        onClose();
    };

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(6px)' }} onClick={onClose}>
            <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '28px', width: '380px', animation: 'bounce-in 0.3s ease' }} onClick={e => e.stopPropagation()}>
                <h2 style={{ marginBottom: '20px', fontFamily: 'Outfit', fontSize: '1.1rem' }}>Edit Exhibit</h2>
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Exhibit Name</label>
                    <input className="input" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Max Capacity</label>
                    <input className="input" type="number" value={capacity} onChange={e => setCapacity(e.target.value)} min="1" max="500" />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                        {saving ? <><div className="spinner" /> Saving...</> : '✓ Save Changes'}
                    </button>
                    <button onClick={onClose} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                </div>
            </div>
        </div>
    );
}

function AddExhibitModal({ onSave, onClose }) {
    const [form, setForm] = useState({ name: '', category: 'History', description: '', max_capacity: 20, floor: 'Ground' });
    const [saving, setSaving] = useState(false);
    const categories = ['History', 'Science', 'Modern Art', 'Classical Art', 'Interactive'];
    const floors = ['Ground', 'First', 'Second', 'Outdoor'];

    const handleSave = async () => {
        if (!form.name || !form.category) return;
        setSaving(true);
        await onSave(form);
        setSaving(false);
        onClose();
    };

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(6px)' }} onClick={onClose}>
            <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '28px', width: '400px', animation: 'bounce-in 0.3s ease' }} onClick={e => e.stopPropagation()}>
                <h2 style={{ marginBottom: '20px', fontFamily: 'Outfit', fontSize: '1.1rem' }}>➕ Add New Exhibit</h2>
                {[
                    { label: 'Name', key: 'name', type: 'text' },
                    { label: 'Description', key: 'description', type: 'text' },
                    { label: 'Max Capacity', key: 'max_capacity', type: 'number' },
                ].map(f => (
                    <div key={f.key} style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{f.label}</label>
                        <input className="input" type={f.type} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
                    </div>
                ))}
                {[{ label: 'Category', key: 'category', opts: categories }, { label: 'Floor', key: 'floor', opts: floors }].map(sel => (
                    <div key={sel.key} style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{sel.label}</label>
                        <select className="input" style={{ appearance: 'none' }} value={form[sel.key]} onChange={e => setForm(p => ({ ...p, [sel.key]: e.target.value }))}>
                            {sel.opts.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>
                ))}
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <button onClick={handleSave} disabled={saving || !form.name} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                        {saving ? <><div className="spinner" /> Adding...</> : '➕ Add Exhibit'}
                    </button>
                    <button onClick={onClose} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                </div>
            </div>
        </div>
    );
}

export default function ExhibitManager() {
    const [exhibits, setExhibits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editTarget, setEditTarget] = useState(null);
    const [showAdd, setShowAdd] = useState(false);
    const navigate = useNavigate();

    async function loadExhibits() {
        try {
            const { data } = await axios.get(`${API}/admin/exhibits`);
            setExhibits(data);
        } catch {
            setExhibits([
                { id: 1, name: 'Grand Atrium', category: 'History', current_occupancy: 32, max_capacity: 50, occupancyPercent: 64, crowdLevel: 'moderate', crowdColor: '#f59e0b', is_open: true, floor: 'Ground', description: '200-year heritage showcase' },
                { id: 2, name: 'Dino Wing', category: 'Science', current_occupancy: 18, max_capacity: 25, occupancyPercent: 72, crowdLevel: 'crowded', crowdColor: '#ef4444', is_open: true, floor: 'Ground', description: 'Complete dinosaur fossils' },
                { id: 3, name: 'Modern Art Gallery', category: 'Modern Art', current_occupancy: 6, max_capacity: 20, occupancyPercent: 30, crowdLevel: 'quiet', crowdColor: '#10b981', is_open: true, floor: 'First', description: 'Contemporary masterpieces' },
                { id: 4, name: 'Sculpture Garden', category: 'Classical Art', current_occupancy: 15, max_capacity: 60, occupancyPercent: 25, crowdLevel: 'quiet', crowdColor: '#10b981', is_open: true, floor: 'Outdoor', description: 'Marble sculptures outdoors' },
                { id: 5, name: 'Science Lab', category: 'Interactive', current_occupancy: 17, max_capacity: 20, occupancyPercent: 85, crowdLevel: 'crowded', crowdColor: '#ef4444', is_open: true, floor: 'First', description: 'Hands-on STEM experiments' },
                { id: 6, name: 'Ancient Egypt', category: 'History', current_occupancy: 22, max_capacity: 30, occupancyPercent: 73, crowdLevel: 'crowded', crowdColor: '#ef4444', is_open: true, floor: 'Second', description: 'Mummies & pharaoh artifacts' },
                { id: 7, name: 'Space Odyssey', category: 'Science', current_occupancy: 8, max_capacity: 25, occupancyPercent: 32, crowdLevel: 'quiet', crowdColor: '#10b981', is_open: true, floor: 'Second', description: 'NASA-partnered space exhibit' },
                { id: 8, name: 'Photography Hall', category: 'Modern Art', current_occupancy: 4, max_capacity: 15, occupancyPercent: 27, crowdLevel: 'quiet', crowdColor: '#10b981', is_open: false, floor: 'Second', description: 'World-renowned photography' },
            ]);
        } finally { setLoading(false); }
    }

    useEffect(() => { loadExhibits(); const iv = setInterval(loadExhibits, 8000); return () => clearInterval(iv); }, []);

    const handleToggle = async (id, current) => {
        try { await axios.put(`${API}/admin/exhibits/${id}`, { is_open: !current }); }
        catch { /* offline fallback */ }
        setExhibits(prev => prev.map(e => e.id === id ? { ...e, is_open: !e.is_open } : e));
    };

    const handleSaveEdit = async (id, updates) => {
        try { await axios.put(`${API}/admin/exhibits/${id}`, updates); }
        catch { /* offline fallback */ }
        setExhibits(prev => prev.map(e => {
            if (e.id !== id) return e;
            const newCap = updates.max_capacity || e.max_capacity;
            return { ...e, ...updates, max_capacity: newCap, occupancyPercent: Math.round((e.current_occupancy / newCap) * 100) };
        }));
    };

    const handleAddExhibit = async (form) => {
        try {
            const { data } = await axios.post(`${API}/admin/exhibits`, { ...form, max_capacity: parseInt(form.max_capacity) });
            setExhibits(prev => [...prev, { ...data.exhibit, current_occupancy: 0, occupancyPercent: 0, crowdLevel: 'quiet', crowdColor: '#10b981' }]);
        } catch {
            const newEx = { id: exhibits.length + 10, ...form, max_capacity: parseInt(form.max_capacity), current_occupancy: 0, occupancyPercent: 0, crowdLevel: 'quiet', crowdColor: '#10b981', is_open: true };
            setExhibits(prev => [...prev, newEx]);
        }
    };

    if (loading) {
        return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}><div className="spinner" style={{ width: '40px', height: '40px' }} /></div>;
    }

    const floorGroups = exhibits.reduce((acc, ex) => {
        const f = ex.floor || 'Ground';
        if (!acc[f]) acc[f] = [];
        acc[f].push(ex);
        return acc;
    }, {});

    const floorOrder = ['Ground', 'First', 'Second', 'Outdoor'];

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', animation: 'fadeInUp 0.5s ease' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>🏛️ <span className="gradient-text-gold">Exhibit Management</span></h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{exhibits.filter(e => e.is_open).length} open · {exhibits.filter(e => !e.is_open).length} closed · {exhibits.length} total</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => navigate('/admin')} className="btn-ghost">← Dashboard</button>
                    <button onClick={() => setShowAdd(true)} className="btn-primary">➕ Add Exhibit</button>
                </div>
            </div>

            {/* Summary cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
                {[
                    { label: 'Total', value: exhibits.length, color: 'var(--teal)' },
                    { label: 'Open', value: exhibits.filter(e => e.is_open).length, color: '#10b981' },
                    { label: 'Crowded', value: exhibits.filter(e => e.is_open && e.occupancyPercent >= 70).length, color: '#ef4444' },
                    { label: 'Avg Occupancy', value: `${Math.round(exhibits.filter(e => e.is_open).reduce((s, e) => s + e.occupancyPercent, 0) / exhibits.filter(e => e.is_open).length)}%`, color: 'var(--gold)' },
                ].map(s => (
                    <div key={s.label} className="glass-card" style={{ padding: '14px', textAlign: 'center' }}>
                        <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.5rem', color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Exhibits by floor */}
            {floorOrder.map(floor => {
                const group = floorGroups[floor];
                if (!group) return null;
                return (
                    <div key={floor} style={{ marginBottom: '28px' }}>
                        <h2 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px', paddingLeft: '4px' }}>
                            {floor === 'Outdoor' ? '🌿' : floor === 'Ground' ? '🏁' : floor === 'First' ? '1️⃣' : '2️⃣'} {floor} Floor
                        </h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                            {group.map((ex, i) => (
                                <div key={ex.id}
                                    className="glass-card"
                                    style={{ padding: '20px', opacity: ex.is_open ? 1 : 0.6, animation: `fadeInUp ${0.1 + i * 0.05}s ease`, borderColor: ex.occupancyPercent >= 70 ? 'rgba(239,68,68,0.3)' : 'var(--border)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                                        <div>
                                            <h3 style={{ fontSize: '0.95rem', marginBottom: '2px' }}>{ex.name}</h3>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ex.category} · {ex.description}</p>
                                        </div>
                                        <button
                                            onClick={() => handleToggle(ex.id, ex.is_open)}
                                            style={{
                                                padding: '5px 12px', borderRadius: '100px', cursor: 'pointer', fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.75rem',
                                                background: ex.is_open ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.12)',
                                                border: `1px solid ${ex.is_open ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                                                color: ex.is_open ? '#10b981' : '#ef4444',
                                                transition: 'var(--transition)'
                                            }}>
                                            {ex.is_open ? '● Open' : '○ Closed'}
                                        </button>
                                    </div>

                                    {/* Occupancy */}
                                    <div style={{ marginBottom: '14px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Occupancy</span>
                                            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: ex.crowdColor }}>
                                                {ex.current_occupancy}/{ex.max_capacity} ({ex.occupancyPercent}%)
                                            </span>
                                        </div>
                                        <div className="progress-bar">
                                            <div className="progress-fill" style={{ width: `${Math.min(100, ex.occupancyPercent)}%`, background: ex.crowdColor || '#10b981' }} />
                                        </div>
                                    </div>

                                    {/* Crowd badge + edit */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span className={`badge badge-${!ex.is_open ? 'closed' : ex.crowdLevel || 'quiet'}`}>
                                            {!ex.is_open ? 'Closed' : ex.crowdLevel === 'quiet' ? '🟢 Quiet' : ex.crowdLevel === 'moderate' ? '🟡 Moderate' : '🔴 Busy'}
                                        </span>
                                        <button onClick={() => setEditTarget(ex)} className="btn-ghost" style={{ fontSize: '0.78rem', padding: '5px 10px' }}>
                                            ✏️ Edit
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}

            {/* Modals */}
            {editTarget && <EditModal exhibit={editTarget} onSave={handleSaveEdit} onClose={() => setEditTarget(null)} />}
            {showAdd && <AddExhibitModal onSave={handleAddExhibit} onClose={() => setShowAdd(false)} />}
        </div>
    );
}

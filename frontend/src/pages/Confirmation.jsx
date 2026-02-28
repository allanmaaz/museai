import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3001/api';

export default function Confirmation() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        async function load() {
            try {
                const { data } = await axios.get(`${API}/tickets/${id}`);
                setTicket(data);
            } catch {
                setTicket({
                    id: id || 'T-DEMO01',
                    user_name: 'You',
                    quantity: 2,
                    visit_date: '2026-03-01',
                    visit_time: '2:30 PM',
                    total_price: 24,
                    status: 'booked',
                    qr_code: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MUSEAI-${id || 'DEMO'}&color=00D4FF&bgcolor=080c18`
                });
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [id]);

    const handleCopy = () => {
        navigator.clipboard.writeText(ticket.id);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
                <div className="spinner" style={{ width: '40px', height: '40px', borderWidth: '3px' }} />
            </div>
        );
    }

    const dateLabel = ticket?.visit_date
        ? new Date(ticket.visit_date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
        : '';

    return (
        <div style={{ maxWidth: '540px', margin: '0 auto' }}>
            <div style={{ animation: 'fadeInUp 0.5s ease' }}>
                {/* Back */}
                <button onClick={() => navigate('/')} className="btn-ghost" style={{ marginBottom: '24px', paddingLeft: 0 }}>
                    ← Back to Chat
                </button>

                {/* Success banner */}
                <div style={{
                    background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(0,212,255,0.1))',
                    border: '1px solid rgba(16,185,129,0.3)',
                    borderRadius: 'var(--radius)',
                    padding: '20px 24px',
                    marginBottom: '24px',
                    display: 'flex', alignItems: 'center', gap: '16px'
                }}>
                    <div style={{ fontSize: '2.5rem', animation: 'bounce-in 0.5s 0.2s both' }}>🎉</div>
                    <div>
                        <h2 style={{ color: '#10b981', marginBottom: '2px' }}>Booking Confirmed!</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Your tickets are ready. Show QR code at the entrance.</p>
                    </div>
                </div>

                {/* Ticket card */}
                <div style={{
                    background: 'linear-gradient(135deg, var(--bg-secondary), rgba(0,212,255,0.05))',
                    border: '1px solid var(--border-glow)',
                    borderRadius: 'var(--radius)',
                    overflow: 'hidden',
                    boxShadow: '0 0 40px rgba(0,212,255,0.1)',
                    animation: 'bounce-in 0.5s 0.1s both'
                }}>
                    {/* Top stripe */}
                    <div style={{ height: '4px', background: 'linear-gradient(90deg, var(--teal), var(--purple))' }} />

                    {/* Ticket info */}
                    <div style={{ padding: '28px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                            <div>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Ticket ID</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <code style={{ fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 700, color: 'var(--teal)' }}>{ticket.id}</code>
                                    <button onClick={handleCopy} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', color: copied ? '#10b981' : 'var(--text-muted)' }}>
                                        {copied ? '✓ Copied' : '📋'}
                                    </button>
                                </div>
                            </div>
                            <span className="badge badge-quiet">✓ Confirmed</span>
                        </div>

                        {/* Ticket details grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '28px' }}>
                            {[
                                { icon: '📅', label: 'Date', value: dateLabel },
                                { icon: '🕐', label: 'Time', value: ticket.visit_time },
                                { icon: '👥', label: 'Visitors', value: `${ticket.quantity} person${ticket.quantity > 1 ? 's' : ''}` },
                                { icon: '💰', label: 'Total Paid', value: `$${ticket.total_price}` },
                            ].map(item => (
                                <div key={item.label} style={{ background: 'var(--bg-card)', borderRadius: '10px', padding: '14px' }}>
                                    <div style={{ fontSize: '1.2rem', marginBottom: '6px' }}>{item.icon}</div>
                                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px' }}>{item.label}</p>
                                    <p style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>{item.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Dashed separator (ticket tear line) */}
                        <div style={{ borderTop: '2px dashed var(--border)', margin: '20px 0', position: 'relative' }}>
                            <div style={{ position: 'absolute', left: '-28px', top: '-12px', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg-primary)' }} />
                            <div style={{ position: 'absolute', right: '-28px', top: '-12px', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg-primary)' }} />
                        </div>

                        {/* QR Code */}
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Scan at Entrance</p>
                            <div style={{
                                display: 'inline-block',
                                padding: '16px',
                                background: '#080c18',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border-glow)',
                                boxShadow: '0 0 30px rgba(0,212,255,0.2)',
                            }}>
                                <img
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=MUSEAI-${ticket.id}&color=00D4FF&bgcolor=080c18`}
                                    alt="QR Code"
                                    style={{ display: 'block', width: '180px', height: '180px' }}
                                />
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '12px' }}>Valid for one-time entry per visitor</p>
                        </div>
                    </div>
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                    <button onClick={() => navigate('/crowd')} className="btn-primary" style={{ flex: 1 }}>
                        🗺️ View Crowd Map
                    </button>
                    <button onClick={() => navigate('/route')} className="btn-secondary" style={{ flex: 1 }}>
                        🧭 Plan My Route
                    </button>
                </div>

                {/* Tips */}
                <div style={{ marginTop: '20px', background: 'var(--teal-dim)', border: '1px solid var(--border-glow)', borderRadius: 'var(--radius-sm)', padding: '14px 18px' }}>
                    <p style={{ fontWeight: 600, color: 'var(--teal)', marginBottom: '6px', fontSize: '0.88rem' }}>💡 Pro Tips</p>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {['Arrive 10 min early to skip the queue', 'Check the Live Map for crowd levels before each exhibit', 'Free audio guide available in the museum app'].map(tip => (
                            <li key={tip} style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>✓ {tip}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

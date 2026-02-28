import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3001/api';

const INITIAL_MESSAGES = [
    { id: 1, from: 'bot', text: "👋 Hi! I'm MuseAI, your personal museum assistant. I can help you **book tickets**, check the **crowd map**, or plan your **perfect route**. What would you like to do today?" }
];

const QUICK_ACTIONS = [
    { icon: '🎟️', label: 'Book Tickets', text: 'I want to book tickets' },
    { icon: '🗺️', label: 'Live Crowd Map', text: 'Show me the crowd map' },
    { icon: '🧭', label: 'Plan My Route', text: 'Plan my museum route' },
    { icon: '⏰', label: 'Today\'s Hours', text: "What are today's hours?" },
];

function parseBookingIntent(msg) {
    const lower = msg.toLowerCase();
    const qtyMatch = msg.match(/(\d+)\s*(?:ticket|person|people|adult)/i);
    const qty = qtyMatch ? parseInt(qtyMatch[1]) : null;
    const dateMatch = lower.includes('today') ? 'today'
        : lower.includes('tomorrow') ? 'tomorrow'
            : lower.includes('saturday') ? 'saturday'
                : lower.includes('sunday') ? 'sunday'
                    : null;
    const wants = lower.includes('book') || lower.includes('ticket') || lower.includes('buy') || lower.includes('visit');
    return { wants, qty, date: dateMatch };
}

function getDateString(relative) {
    const d = new Date();
    if (relative === 'tomorrow') d.setDate(d.getDate() + 1);
    if (relative === 'saturday') { while (d.getDay() !== 6) d.setDate(d.getDate() + 1); }
    if (relative === 'sunday') { while (d.getDay() !== 0) d.setDate(d.getDate() + 1); }
    return d.toISOString().split('T')[0];
}

export default function Landing() {
    const [messages, setMessages] = useState(INITIAL_MESSAGES);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [bookingState, setBookingState] = useState({ step: null, qty: null, date: null, time: null });
    const bookingRef = useRef({ step: null, qty: null, date: null, time: null }); // ref to avoid stale closures
    const [slots, setSlots] = useState([]);
    const slotsRef = useRef([]);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const navigate = useNavigate();

    // Keep ref in sync with state
    const updateBooking = (updater) => {
        setBookingState(prev => {
            const next = typeof updater === 'function' ? updater(prev) : updater;
            bookingRef.current = next;
            return next;
        });
    };

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const addMessage = (from, text, extra = {}) => {
        setMessages(prev => [...prev, { id: Date.now() + Math.random(), from, text, ...extra }]);
    };

    const botReply = async (text, extra = {}) => {
        setIsTyping(true);
        await new Promise(r => setTimeout(r, 900 + Math.random() * 500));
        setIsTyping(false);
        addMessage('bot', text, extra);
    };

    const fetchSlots = async (date) => {
        try {
            const { data } = await axios.get(`${API}/tickets/availability/${date}`);
            return data;
        } catch {
            return [
                { time: '10:00 AM', available: 35 },
                { time: '11:30 AM', available: 28 },
                { time: '1:00 PM', available: 42 },
                { time: '2:30 PM', available: 15 },
                { time: '4:00 PM', available: 38 },
                { time: '5:30 PM', available: 20 },
            ];
        }
    };

    const bookTicket = async (qty, date, time) => {
        try {
            const { data } = await axios.post(`${API}/tickets/book`, {
                userName: 'You', quantity: qty, visitDate: date, visitTime: time
            });
            return data.ticket;
        } catch {
            return {
                id: `T-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
                user_name: 'You', quantity: qty, visit_date: date, visit_time: time,
                total_price: qty * 12, status: 'booked',
                qr_code: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MUSEAI-DEMO`
            };
        }
    };

    const handleSend = async (text = input.trim()) => {
        if (!text) return;
        setInput('');
        addMessage('user', text);

        const lower = text.toLowerCase();

        // ── Step-based booking flow (use ref for fresh state in async closures) ──
        const bs = bookingRef.current;
        const currentSlots = slotsRef.current;

        if (bs.step === 'qty') {
            const n = parseInt(text);
            if (!n || n < 1 || n > 20) {
                await botReply("Please enter a valid number of tickets (1-20) 🎟️");
                return;
            }
            updateBooking(prev => ({ ...prev, qty: n, step: 'date' }));
            await botReply(`Great! **${n} ticket${n > 1 ? 's' : ''}** — now, what date would you like to visit?\n\nType a date like **"March 15"** or say **"today"** / **"tomorrow"**.`);
            return;
        }

        if (bs.step === 'date') {
            const d = new Date();
            let dateStr;
            if (lower.includes('today')) { dateStr = d.toISOString().split('T')[0]; }
            else if (lower.includes('tomorrow')) { d.setDate(d.getDate() + 1); dateStr = d.toISOString().split('T')[0]; }
            else if (lower.includes('saturday')) { while (d.getDay() !== 6) d.setDate(d.getDate() + 1); dateStr = d.toISOString().split('T')[0]; }
            else if (lower.includes('sunday')) { while (d.getDay() !== 0) d.setDate(d.getDate() + 1); dateStr = d.toISOString().split('T')[0]; }
            else {
                const parsed = new Date(text);
                dateStr = isNaN(parsed) ? null : parsed.toISOString().split('T')[0];
            }
            if (!dateStr) {
                await botReply("I didn't catch that date. Try saying **\"today\"**, **\"tomorrow\"**, **\"Saturday\"**, or a date like **\"March 15\"**.");
                return;
            }
            updateBooking(prev => ({ ...prev, date: dateStr, step: 'time' }));
            const available = await fetchSlots(dateStr);
            slotsRef.current = available;
            setSlots(available);
            const dateLabel = new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
            await botReply(`📅 **${dateLabel}** — here are the available time slots:`, { slots: available });
            return;
        }

        if (bs.step === 'time') {
            const slot = currentSlots.find(s => s.time.toLowerCase() === text.toLowerCase() ||
                s.time.toLowerCase().includes(text.toLowerCase()) ||
                text.toLowerCase().includes(s.time.split(' ')[0]));
            if (!slot) {
                await botReply("Please select one of the time slots shown above! Tap a slot or type the time.");
                return;
            }
            const qty = bs.qty;
            const date = bs.date;
            updateBooking(prev => ({ ...prev, time: slot.time, step: 'confirm' }));
            await botReply(`🎯 **${qty} ticket${qty > 1 ? 's' : ''}** at **${slot.time}** — total **$${qty * 12}**\n\nReady to confirm your booking?`, { showConfirm: true, qty, date, time: slot.time });
            return;
        }

        if (bs.step === 'confirm') {
            if (lower.includes('yes') || lower.includes('confirm') || lower.includes('book') || lower === 'yes!') {
                const { qty, date, time } = bs;
                const ticket = await bookTicket(qty, date, time);
                updateBooking({ step: null, qty: null, date: null, time: null });
                slotsRef.current = [];
                await botReply(`✅ **Booking confirmed!** Your QR code is ready.\n\n🎟️ **Ticket ID:** ${ticket.id}\n📅 ${ticket.visit_date} @ ${ticket.visit_time}\n👥 ${ticket.quantity} visitor${ticket.quantity > 1 ? 's' : ''} • 💰 $${ticket.total_price}`, { ticketId: ticket.id });
                return;
            } else {
                updateBooking({ step: null, qty: null, date: null, time: null });
                slotsRef.current = [];
                await botReply("No problem! The booking was cancelled. Is there anything else I can help you with?");
                return;
            }
        }

        // ── Intent detection ──
        const intent = parseBookingIntent(text);

        if (intent.wants) {
            if (intent.qty && intent.date) {
                const dateStr = getDateString(intent.date);
                updateBooking({ step: 'time', qty: intent.qty, date: dateStr, time: null });
                const available = await fetchSlots(dateStr);
                slotsRef.current = available;
                setSlots(available);
                await botReply(`Picking **${intent.qty} ticket${intent.qty > 1 ? 's' : ''}** for **${intent.date}**! Choose a time:`, { slots: available });
            } else if (intent.qty) {
                updateBooking({ step: 'date', qty: intent.qty, date: null, time: null });
                await botReply(`**${intent.qty} tickets** — what date would you like to visit? Say "today", "tomorrow", "Saturday", or type a date.`);
            } else {
                updateBooking({ step: 'qty', qty: null, date: null, time: null });
                await botReply("I'd love to help you get tickets! 🎟️\n\nHow many tickets do you need?");
            }
            return;
        }

        if (lower.includes('crowd') || lower.includes('busy') || lower.includes('map')) {
            await botReply("Sure! Head to the **Live Map** tab to see real-time crowd levels across all exhibits. 🗺️\n\nRight now, the **Modern Art Gallery** and **Space Odyssey** are looking very quiet!");
            return;
        }

        if (lower.includes('route') || lower.includes('plan') || lower.includes('navigate') || lower.includes('path')) {
            await botReply("Great idea! 🧭 Head to **My Route** and I'll create a personalized tour based on your interests and how much time you have. No crowds, just great art!");
            return;
        }

        if (lower.includes('hour') || lower.includes('open') || lower.includes('close') || lower.includes('time')) {
            await botReply("The museum is open **10:00 AM – 8:00 PM** daily. 🕐\n\n- 🌅 **Morning (10am–12pm):** Usually quiet\n- 🌸 **Afternoon (1pm–3pm):** Peak hours, a bit busy\n- 🌇 **Evening (5pm–8pm):** Quiet again, great for photos!");
            return;
        }

        if (lower.includes('price') || lower.includes('cost') || lower.includes('how much')) {
            await botReply("🎟️ **Ticket Prices:**\n\n- Adults: **$12/person**\n- Children (under 12): **$6/person**\n- Seniors (65+): **$8/person**\n- Members: **Free!**\n\nGroup discounts available for 10+ visitors. Want to book now?");
            return;
        }

        if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey') || lower.includes('help')) {
            await botReply("Hey there! 👋 I'm here to make your museum visit amazing. I can:\n\n🎟️ **Book tickets** — instant QR code\n🗺️ **Show crowd levels** — avoid the rush\n🧭 **Plan your route** — based on your interests\n\nWhat would you like to explore?");
            return;
        }

        await botReply("I'm not quite sure about that, but I'm getting smarter every day! 🤖\n\nTry asking me to **book tickets**, show the **crowd map**, or **plan your route** through the museum.");
    };

    const handleSlotSelect = (slot) => handleSend(slot.time);
    const handleQuickAction = (text) => handleSend(text);
    const handleConfirm = () => handleSend('yes confirm');
    const handleConfirmCancel = () => handleSend('no cancel');
    const handleViewTicket = (id) => navigate(`/confirmation/${id}`);

    return (
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: '24px', animation: 'fadeInUp 0.5s ease' }}>
                <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>
                    🤖 <span className="gradient-text">AI Museum Assistant</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    Chat naturally · Book tickets · Explore smarter
                </p>
            </div>

            {/* Quick actions */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
                {QUICK_ACTIONS.map(a => (
                    <button key={a.label} onClick={() => handleQuickAction(a.text)}
                        className="btn-secondary"
                        style={{ padding: '8px 14px', fontSize: '0.82rem', borderRadius: '100px' }}>
                        {a.icon} {a.label}
                    </button>
                ))}
            </div>

            {/* Chat window */}
            <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 280px)', minHeight: '420px' }}>
                {/* Messages */}
                <div className="chat-messages" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px', paddingRight: '4px' }}>
                    {messages.map(msg => (
                        <div key={msg.id}>
                            {/* Avatar */}
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', flexDirection: msg.from === 'user' ? 'row-reverse' : 'row' }}>
                                {msg.from === 'bot' && (
                                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'var(--teal-dim)', border: '1px solid var(--border-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', flexShrink: 0 }}>🤖</div>
                                )}
                                <div className={`chat-bubble ${msg.from}`}
                                    dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }}
                                />
                                {msg.from === 'user' && (
                                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'var(--purple-dim)', border: '1px solid rgba(168,85,247,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', flexShrink: 0 }}>👤</div>
                                )}
                            </div>

                            {/* Time slots */}
                            {msg.slots && (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px', paddingLeft: '38px' }}>
                                    {msg.slots.map(slot => (
                                        <button key={slot.time} onClick={() => handleSlotSelect(slot)}
                                            style={{
                                                padding: '8px 14px', borderRadius: '10px', cursor: 'pointer',
                                                background: slot.available > 10 ? 'rgba(16,185,129,0.12)' : slot.available > 0 ? 'rgba(245,158,11,0.12)' : 'rgba(239,68,68,0.12)',
                                                border: `1px solid ${slot.available > 10 ? 'rgba(16,185,129,0.3)' : slot.available > 0 ? 'rgba(245,158,11,0.3)' : 'rgba(239,68,68,0.3)'}`,
                                                color: slot.available > 10 ? '#10b981' : slot.available > 0 ? '#f59e0b' : '#ef4444',
                                                fontSize: '0.82rem', fontWeight: 600, fontFamily: 'Outfit',
                                                transition: 'var(--transition)'
                                            }}>
                                            {slot.time}
                                            <span style={{ fontSize: '0.72rem', opacity: 0.8, marginLeft: '4px' }}>({slot.available} left)</span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Confirm buttons */}
                            {msg.showConfirm && (
                                <div style={{ display: 'flex', gap: '8px', marginTop: '12px', paddingLeft: '38px' }}>
                                    <button onClick={handleConfirm} className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
                                        ✅ Confirm Booking
                                    </button>
                                    <button onClick={handleConfirmCancel} className="btn-secondary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
                                        Cancel
                                    </button>
                                </div>
                            )}

                            {/* View ticket button */}
                            {msg.ticketId && (
                                <div style={{ paddingLeft: '38px', marginTop: '12px' }}>
                                    <button onClick={() => handleViewTicket(msg.ticketId)} className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
                                        🎟️ View My Ticket & QR Code
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Typing indicator */}
                    {isTyping && (
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                            <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'var(--teal-dim)', border: '1px solid var(--border-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}>🤖</div>
                            <div className="chat-bubble bot" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '12px 16px' }}>
                                <span className="typing-dot" />
                                <span className="typing-dot" />
                                <span className="typing-dot" />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input bar */}
                <div style={{ marginTop: '16px', display: 'flex', gap: '10px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                    <input
                        ref={inputRef}
                        className="input"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                        placeholder="Type a message... (e.g. 'Book 2 tickets for Saturday')"
                    />
                    <button onClick={() => handleSend()} className="btn-primary" style={{ padding: '12px 20px', flexShrink: 0 }}
                        disabled={!input.trim()}>
                        ➤
                    </button>
                </div>
            </div>
        </div>
    );
}

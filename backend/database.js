// In-memory data store for MuseAI backend
// Designed to run with pure Node.js, no native modules needed

const { v4: uuidv4 } = require('uuid');

// ─── Exhibits ────────────────────────────────────────────────────────────────
const exhibits = [
  { id: 1, name: 'Grand Atrium', category: 'History', description: "200-year heritage showcase", max_capacity: 50, current_occupancy: 32, duration_minutes: 15, floor: 'Ground', is_open: true },
  { id: 2, name: 'Dino Wing', category: 'Science', description: "Complete dinosaur fossils", max_capacity: 25, current_occupancy: 18, duration_minutes: 35, floor: 'Ground', is_open: true },
  { id: 3, name: 'Modern Art Gallery', category: 'Modern Art', description: "Contemporary masterpieces", max_capacity: 20, current_occupancy: 6, duration_minutes: 25, floor: 'First', is_open: true },
  { id: 4, name: 'Sculpture Garden', category: 'Classical Art', description: "Marble sculptures outdoors", max_capacity: 60, current_occupancy: 15, duration_minutes: 20, floor: 'Outdoor', is_open: true },
  { id: 5, name: 'Interactive Science Lab', category: 'Interactive', description: "Hands-on STEM experiments", max_capacity: 20, current_occupancy: 17, duration_minutes: 40, floor: 'First', is_open: true },
  { id: 6, name: 'Ancient Egypt', category: 'History', description: "Mummies & pharaoh artifacts", max_capacity: 30, current_occupancy: 22, duration_minutes: 30, floor: 'Second', is_open: true },
  { id: 7, name: 'Space Odyssey', category: 'Science', description: "NASA-partnered space exhibit", max_capacity: 25, current_occupancy: 8, duration_minutes: 35, floor: 'Second', is_open: true },
  { id: 8, name: 'Photography Hall', category: 'Modern Art', description: "World-renowned photography", max_capacity: 15, current_occupancy: 4, duration_minutes: 20, floor: 'Second', is_open: false },
];

// ─── Users ───────────────────────────────────────────────────────────────────
const users = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'visitor' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'visitor' },
  { id: 3, name: 'Admin', email: 'admin@museai.com', role: 'admin' },
  { id: 4, name: 'Sarah C.', email: 'sarah@example.com', role: 'visitor' },
  { id: 5, name: 'Mike Chen', email: 'mike@example.com', role: 'visitor' },
];

// ─── Tickets ─────────────────────────────────────────────────────────────────
const tickets = [
  { id: 'T-DEMO01', user_id: 1, user_name: 'John Doe', quantity: 2, visit_date: '2026-03-01', visit_time: '2:30 PM', status: 'booked', total_price: 24, qr_code: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MUSEAI-T-DEMO01', created_at: new Date().toISOString() },
  { id: 'T-DEMO02', user_id: 2, user_name: 'Jane Smith', quantity: 1, visit_date: '2026-03-01', visit_time: '10:00 AM', status: 'used', total_price: 12, qr_code: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MUSEAI-T-DEMO02', created_at: new Date().toISOString() },
  { id: 'T-DEMO03', user_id: 4, user_name: 'Sarah C.', quantity: 4, visit_date: '2026-02-28', visit_time: '11:30 AM', status: 'booked', total_price: 48, qr_code: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MUSEAI-T-DEMO03', created_at: new Date().toISOString() },
  { id: 'T-DEMO04', user_id: 5, user_name: 'Mike Chen', quantity: 2, visit_date: '2026-02-28', visit_time: '4:00 PM', status: 'booked', total_price: 24, qr_code: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MUSEAI-T-DEMO04', created_at: new Date().toISOString() },
];

// ─── Check-ins (synthetic) ───────────────────────────────────────────────────
const checkIns = Array.from({ length: 60 }, (_, i) => ({
  id: i + 1,
  user_id: (i % 5) + 1,
  exhibit_id: (i % 8) + 1,
  timestamp: new Date(Date.now() - (i % 8) * 3600000).toISOString(),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getCrowdLevel(current, max) {
  const r = current / max;
  if (r < 0.4) return { level: 'quiet', label: 'Quiet', color: '#10b981' };
  if (r < 0.7) return { level: 'moderate', label: 'Moderate', color: '#f59e0b' };
  return { level: 'crowded', label: 'Busy', color: '#ef4444' };
}

// ─── Crowd simulation ────────────────────────────────────────────────────────
setInterval(() => {
  exhibits.forEach(ex => {
    if (!ex.is_open) return;
    const delta = Math.floor(Math.random() * 5) - 2; // -2 to +2
    ex.current_occupancy = Math.max(0, Math.min(ex.max_capacity, ex.current_occupancy + delta));
  });
}, 10000);

// ─── Exports ─────────────────────────────────────────────────────────────────
module.exports = { exhibits, users, tickets, checkIns, getCrowdLevel, uuidv4 };

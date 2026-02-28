# 🏛️ MuseAI — Smart Museum Assistant

> An AI-powered museum experience platform built for hackathons. Combines intelligent ticketing, real-time crowd insights, and personalized navigation into one sleek app.

![MuseAI](https://img.shields.io/badge/MuseAI-MVP-00d4ff?style=for-the-badge&logo=react)
![Node](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🤖 **AI Chatbot Booking** | Natural language ticket booking with step-by-step flow & QR code generation |
| 🗺️ **Live Crowd Map** | Real-time SVG floor plan showing occupancy levels across all exhibits |
| 🧭 **Smart Route Planner** | Personalized museum routes optimized for interests + crowd avoidance |
| 📊 **Admin Dashboard** | KPI cards, visitor traffic charts, occupancy analytics |
| 🏛️ **Exhibit Manager** | Add, edit, toggle exhibits open/closed with live updates |

---

## 🏗️ Tech Stack

### Backend
- **Express.js** — REST API server
- **In-memory data store** — No DB setup needed, zero dependencies
- **CORS enabled** — Ready for local dev

### Frontend
- **React 19** + **Vite**
- **React Router v7** — Client-side routing
- **Recharts** — Admin analytics charts
- **Axios** — API communication
- **Vanilla CSS** — Glassmorphism dark UI + animations

---

## 🚀 Quick Start

### 1. Clone the repo
```bash
git clone https://github.com/allanmaaz/museai.git
cd museai
```

### 2. Start the Backend
```bash
cd backend
npm install
npm run dev
# → API running at http://localhost:3001
```

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
# → App running at http://localhost:5173
```

### 4. Open the app
Go to **http://localhost:5173** in your browser.

---

## 📁 Project Structure

```
ino2/
├── backend/
│   ├── server.js          # Express app entry point
│   ├── database.js        # In-memory data store + crowd simulation
│   └── routes/
│       ├── auth.js        # Login endpoint
│       ├── tickets.js     # Booking + availability
│       ├── crowd.js       # Live heatmap + predictions
│       ├── route.js       # Personalized route generation
│       └── admin.js       # KPIs, charts, exhibit management
│
└── frontend/
    └── src/
        ├── App.jsx              # Layout + routing + sidebar
        ├── index.css            # Design system (glassmorphism)
        └── pages/
            ├── Landing.jsx      # AI chatbot ticket booking
            ├── CrowdMap.jsx     # Live SVG floor plan
            ├── MyRoute.jsx      # Route planner
            ├── Confirmation.jsx # Ticket + QR code
            ├── AdminDashboard.jsx  # Analytics
            └── ExhibitManager.jsx  # Exhibit CRUD
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/tickets/book` | Book tickets |
| GET | `/api/tickets/availability/:date` | Get time slot availability |
| GET | `/api/tickets/:id` | Get ticket by ID |
| GET | `/api/crowd/heatmap` | Live crowd data for all exhibits |
| POST | `/api/route/generate` | Generate personalized route |
| GET | `/api/admin/kpis` | Dashboard KPIs |
| GET | `/api/admin/hourly-traffic` | Hourly visitor traffic |
| GET | `/api/admin/exhibits` | All exhibits with crowd data |
| PUT | `/api/admin/exhibits/:id` | Update exhibit |
| POST | `/api/admin/exhibits` | Add new exhibit |

---

## 🎨 Design

- **Dark glassmorphism** UI with animated background orbs
- **Outfit + Inter** Google Fonts
- **Real-time** crowd simulation (updates every 10s)
- Responsive layout with sidebar navigation

---

## 👤 Author

**Allan Maaz** · [allanmaazimdad@gmail.com](mailto:allanmaazimdad@gmail.com)

---

*Built with ❤️ for hackathon — MuseAI MVP*

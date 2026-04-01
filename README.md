# 🗺️ Cognimap — Intelligent Navigation Platform

> Navigate smarter, not just faster. Cognimap enhances Google Maps with real-time AQI, road safety scores, weather intelligence, and community hazard reporting.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas) — *optional, app works in demo mode without it*
- Google Maps API key — *optional, app has a demo map fallback*
- OpenWeather API key — *optional, simulated data used otherwise*

---

### 1. Backend Setup

```bash
cd backend
npm install
# Edit .env with your API keys (see below)
npm run dev      # starts on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
# Edit .env with your API keys (see below)
npm run dev      # starts on http://localhost:5173
```

---

## 🔑 Environment Variables

### `backend/.env`
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/cognimap
JWT_SECRET=cognimap_super_secret_jwt_key_2024
GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY
OPENWEATHER_API_KEY=YOUR_OPENWEATHER_API_KEY
AQICN_API_KEY=YOUR_AQICN_API_KEY
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### `frontend/.env`
```env
VITE_GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

> 💡 **Demo mode**: The app runs fully without any API keys using simulated route data, weather, and AQI.

---

## 📁 Project Structure

```
Cognimap/
├── frontend/                  # React + Vite frontend
│   └── src/
│       ├── components/        # Navbar, RoutePanel, ReportModal, etc.
│       ├── pages/             # LandingPage, MapPage, AuthPage
│       ├── store/             # Zustand global state
│       └── lib/               # API client + constants
├── backend/                   # Node.js + Express backend
│   ├── routes/                # auth, routes, reports, environment
│   ├── models/                # User, Report (MongoDB/Mongoose)
│   └── middleware/            # JWT auth middleware
└── README.md
```

---

## ✨ Features

| Feature | Status |
|---|---|
| Google Maps integration (+ demo fallback) | ✅ |
| Smart route scoring (AQI + Road + Weather + Time) | ✅ |
| Air quality data (OpenWeather / simulated) | ✅ |
| Road condition community reports | ✅ |
| Real-time updates via Socket.io | ✅ |
| JWT authentication (register/login) | ✅ |
| Dark mode map | ✅ |
| Gamification (points, badges, levels) | ✅ |
| Route comparison (fastest vs safest vs eco) | ✅ |
| Environment banner (AQI + weather strip) | ✅ |

---

## 🌐 API Endpoints

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PATCH | `/api/auth/preferences` | Update route preference |
| POST | `/api/routes/smart` | Compute smart route scores |
| GET | `/api/reports` | List active road reports |
| POST | `/api/reports` | Submit a new report |
| POST | `/api/reports/:id/upvote` | Upvote a report |
| GET | `/api/environment/aqi` | Get AQI for coordinates |
| GET | `/api/environment/weather` | Get weather for coordinates |
| GET | `/api/health` | Server health check |

---

## 🏗️ Tech Stack

- **Frontend**: React 19, Vite, Zustand, Framer Motion, Socket.io client, `@react-google-maps/api`
- **Backend**: Node.js, Express, Socket.io, Mongoose, JWT, bcryptjs
- **Database**: MongoDB (with graceful fallback to demo mode)
- **APIs**: Google Maps Platform, OpenWeather Air Pollution & Weather API

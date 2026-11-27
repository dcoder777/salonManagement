# Aura Luxe — Salon Management System (MERN)

Full-stack Salon Management System built with **React (Vite) + Tailwind CSS + Recharts + jsPDF** and **Node.js + Express.js + MongoDB (Mongoose)**.

## Demo Mode (Zero Database Required / Vercel Ready)

By default, the frontend runs in **Demo Mode** using an in-browser `localStorage`-persisted store (`client/src/data/mockStore.js`) with realistic seed data:

- **Admin**: `admin@aurasalon.in` / `admin123`
- **Active Staff**: `STF-001` (`riya@aurasalon.in`) / `staff123`
- **Terminated Staff** (login blocked with 403): `STF-005` (`neha@aurasalon.in`) / `staff123`

## Local Development (Frontend Demo)

```bash
cd client
npm install
npm run dev
```

## Full MERN Backend Setup (Optional MongoDB)

1. Configure `/server/.env` from `/server/.env.example`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/salon_management
   JWT_SECRET=your_secret_key
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```
2. Seed MongoDB and start the API:
   ```bash
   cd server
   npm install
   npm run seed
   npm run dev
   ```
3. In `/client/.env`, set `VITE_USE_BACKEND=true` and `VITE_API_URL=http://localhost:5000/api`, then run `npm run dev`.

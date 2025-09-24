# Pantheon Admin Portal

A modern, secure, and scalable admin dashboard and information portal with:
- Role-based access control (RBAC) and audit logging
- Blog/content management, announcements, and ticketing system
- Real-time notifications, statistics, and SLA countdowns
- Multilingual UI (i18n)
- Secure communication (HTTPS, JWT, encrypted storage)
- Asynchronous job queue for backend tasks

## Project Structure

```
Pantheon/
  frontend/   # React + TypeScript (UI, i18n, routing, hooks, styles)
  backend/    # Node.js + Express (API, RBAC, audit, queue, mail, crypto)
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm
- MongoDB (local or cloud)

### Setup

1. **Install dependencies**
   ```sh
   cd frontend && npm install
   cd ../backend && npm install
   ```
2. **Configure environment**
   - Copy `backend/.env.example` to `backend/config/.env` and fill in values.
3. **Run backend**
   ```sh
   cd backend
   npm run dev
   ```
4. **Run frontend**
   ```sh
   cd frontend
   npm run dev
   ```
5. **Access**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## Features
- Admin dashboard with stats, audit, and notifications
- Blog/announcement management
- Ticketing and chat system
- RBAC, audit log, and secure API
- Multilanguage support (EN/ID)
- Asynchronous job queue

## Security
- All sensitive data encrypted in backend
- HTTPS recommended for production
- JWT authentication for API

## License
MIT

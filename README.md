# Secure File Hosting - Full Project

This project contains a complete MERN-style (backend Express + MongoDB, frontend static) secure file hosting application.

## Contents
- backend/: Node.js + Express backend
- frontend/: Static frontend (HTML/CSS/JS)

## Setup
1. Copy `.env.example` to `.env` and fill values.
2. Start backend:
   ```
   cd backend
   npm install
   npm run start
   ```
3. Open `frontend/index.html` in your browser (or serve it via any static server).

## Notes
- Uploads are stored in `backend/uploads`.
- Share links: `/api/share/:token`
- Owner-only download: `/api/files/:id/download` (auth required for private files)

# Soham ❤️ Shreya — Ultra-Premium Royal Indian Digital Wedding Invitation

A full-stack luxury digital wedding invitation built with **React 18**, **Framer Motion**, **Vite**, **Express**, and **SQLite (`node:sqlite`)** (with automatic atomic JSON fallback).

## Quick Start

1. **Install dependencies** (already installed):
   ```powershell
   npm install
   ```
2. **Build & start the full-stack server (Frontend + RSVP Database API)**:
   ```powershell
   npm start
   ```
   Then open **http://localhost:5000** in your browser.

3. **Development mode (with hot reload)**:
   Run two terminals:
   ```powershell
   npm run server
   npm run dev
   ```

## Editing Wedding Details & Placeholders

All unknown dates, timings, venues, story milestones, family names, and portrait slots use clearly marked editable placeholders:

1. **In-App Studio Editor**: Click **Studio** in the top navigation bar (or **Customize Invitation & View RSVPs** in the footer) to edit any detail live, upload custom photos for Soham & Shreya, configure the Google Maps venue, and inspect/export saved RSVPs as CSV.
2. **Source Configuration File**: Edit `src/config/weddingConfig.js` directly.
3. **Guest Share Mode**: Sharing via the **WhatsApp** or **Share** buttons automatically appends `?guest=1`, presenting guests with a pure invitation view without editor buttons.

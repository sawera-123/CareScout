# CareScout — Complete MERN Stack Application (Blue Edition — Final)

A complete, deployable **MERN Stack** (MongoDB Atlas, Express.js, React 18, Node.js) platform connecting families in Lahore with **20 verified Caretakers** (childcare & household helpers) and **30 Schools & Daycare Institutes**, built to match the **CareScout Blue Edition** design.

## What's Included in Final Edition
- **30 Lahore Schools & Daycares (`backend/utils/seed.js`)** — Free public search, left filter sidebar (Area, Fee Range slider, Facilities checkboxes, Age Group, Verified Only toggle), Grid/List view toggle, and side-by-side comparison (up to 3 institutes).
- **20 Verified Lahore Caretakers (`backend/utils/seed.js`)** — Individual services (`hourly`, `daily`, `weekly`, `monthly`), complete care packages, verified badges, portraits, and backend-enforced 15% commission snapshot on every booking.
- **Floating AI Smart Search Chatbot (`frontend/src/components/ChatBot.jsx`)** — Available on every page! Ask in plain English about fees, schools, daycares, facilities (CCTV, Montessori, infant care), areas (DHA, Gulberg, Johar Town, Model Town, Cantt, etc.), or caretakers. Powered by `POST /api/community/chatbot` querying MongoDB Atlas in real time.
- **Pixel-Matched Blue Edition UI:**
  - **Home Page (`Home.jsx`):** Hero with dual Find Caretakers / Schools & Daycares search box, social proof, platform stats, 3 photo feature cards, Featured Schools & Caretakers, and How CareScout Works.
  - **Schools & Daycares (`Institutes.jsx`):** Left filter sidebar matching the Blue Edition mockup, 2-column photo grid, Verified badges, fee tags, and side-by-side Compare bar.
  - **Caretaker Detail (`CaretakerDetail.jsx`):** Exact 2-column layout with large rounded portrait, Services & Dynamic Rates table, Complete Care Packages, Verified Reviews, and right-hand sticky Booking Summary card with live `Base + 15% Commission = Total` calculation.
  - **Interactive Role Dashboards (`Dashboard.jsx`):** Deep-blue sidebar navigation, greeting header, KPI stat cards, Active Bookings with photo avatars & price breakdown, Pricing Calculator, Recent Notifications, **Caretaker Document Upload & Services Manager**, **Institute Profile Editor**, **Admin Verification Queues (Caretaker with View Docs modal + Institute)**, **Users Management**, **Complaints**, and **Global Commission Settings**.

## Quick Start (Run in VS Code)

### 1. Backend Setup (Terminal 1)
```bash
cd backend
npm install
```
Open `backend/.env` and replace `YOUR_PASSWORD` with your real MongoDB Atlas password (your cluster address `cluster0.6qzk6by.mongodb.net` and username `sawerafiveronline12_db_user` are already pre-filled):
```env
MONGO_URI=mongodb+srv://sawerafiveronline12_db_user:YOUR_PASSWORD@cluster0.6qzk6by.mongodb.net/carescout?retryWrites=true&w=majority
```
Then seed all **30 Lahore schools/daycares + 20 verified caretakers** and start the server:
```bash
npm run seed
npm run dev
```

### 2. Frontend Setup (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

## Demo Accounts (after running `npm run seed`)
- **Admin:** `admin@carescout.pk` / `Admin@123`
- **Customer / Parent:** `parent@carescout.pk` / `Parent@123`
- **Caretaker:** `ayesha@carescout.pk` / `Care@123` (or `zainab@carescout.pk`, `sana@carescout.pk`, etc. — all 20 use `Care@123`)
- **Institute:** `peekaboo@carescout.pk` / `School@123`

Set-Content -Path README.md -Value "# CareScout-FYP`nFull-stack MERN web application with MongoDB Atlas." -Encoding Ascii
Temporary draft line

Accidental test line

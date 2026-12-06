# UniRide: Campus TomTom & Auto Ride-Sharing Web Portal

> **Academic Minor Project Specification & Functional Implementation**  
> Department of Computer Science & Engineering • Prepared for Project Viva Presentation & College Deployment

---

## 📌 Project Overview
Commuting by e-rickshaws (**TomToms**) or auto-rickshaws around university campuses, student hostels, bus stands, and railway stations is a daily challenge for students—especially splitting fares fairly, finding co-riders for early morning flights or late-night study return, and contacting reliable drivers.

**UniRide** is a full-featured web portal engineered specifically for college students and campus drivers. It aggregates student co-riders at fixed campus checkpoints, provides a mathematical smart fare split formula, enables 1-click driver communication via WhatsApp and direct calling, and includes an administrative dashboard with proctor verification for student safety.

---

## ✨ 7 Value-Add Features Implemented

1. **Pre-Scheduled "Station / Airport / Exam" Pools**
   - Enables scheduling ride pools days in advance (e.g. *Leaving for Railway Station this Sunday at 05:30 AM — 2 seats empty*).
   - Dedicated tags for Station, Airport, Exam Special, Late Night Transit, and Market Errands.

2. **Fixed Campus Checkpoints (Stoppage System)**
   - Replaces fragile GPS turn-by-turn routing with predefined popular campus checkpoints (Campus Gate 1, Girls Hostel Complex, Boys Hostel Hub, Central Library, City Railway Station, Airport Terminal 1, Medical College Chowk).
   - Co-riders can pick an intermediate drop-off checkpoint along the host's route.

3. **Smart Fare Split Calculator**
   - Automatically computes equal splits across confirmed members (e.g., ₹140 total TomTom fare ÷ 7 passengers = ₹20 per student).
   - Features **distance-weighted midway drop discounts** so students alighting midway pay fair, proportional rates while the driver receives the full agreed hiring fee.
   - Interactive simulator tab for viva demonstration.

4. **Campus-Only Security & Women-Only Pool Option**
   - **Domain Email Verification**: Restricted account creation to `@college.edu.in` domains to prevent outside spam.
   - **Women-Only Pool Filter**: Female students can restrict ride pool creation and seat requests exclusively to other verified female students for late-evening commute safety.
   - **Emergency Contacts**: Optional guardian/parent and campus proctor contacts attached to student profiles.

5. **Driver Availability Status & Direct WhatsApp/Call Action**
   - Verified driver cards displaying vehicle registration plate (e.g., `UP-65-TT-1042`), vehicle color motif, and standby locations.
   - Live availability status: **Available on Stand** (pulsing green), **Busy on Trip**, or **Offline**.
   - **1-Click WhatsApp Button**: Uses standard `wa.me/<number>?text=...` with pre-filled respectful messages (*"Namaste Bhaiya, are you available near Gate 1 for 4 passengers?"*).
   - **Direct Call Button**: One-tap phone calling without saving numbers.

6. **Quick Pool Chat / Coordination Hub**
   - Real-time in-app coordination hub for confirmed pool members.
   - Quick one-tap assembly tags: *"Wearing black hoodie"*, *"At the Gate 1 ATM"*, *"Bhaiya has arrived"*, *"2 mins away"*.

7. **Lost & Found Registry / Driver Rating**
   - Report items left in vehicles by matching vehicle registration plates.
   - 1-click WhatsApp button to contact the driver of the vehicle where the item was left.
   - Driver badge system: **"Verified by Campus Security"** and student 5-star ratings.

---

## 🧩 Core Module Architecture

- **Module A: Authentication & User Profile**
  - Institutional domain validation (`@college.edu.in`).
  - Roll number, department, year, gender, hostel room, and emergency contacts.
  - Persona switcher for effortless examiner testing during project vivas.

- **Module B: Ride Pooling (Create & Join)**
  - Host a pool form with capacity constraints (7-seater TomTom, 4-seater Auto, 4-seater Taxi).
  - Search & filter feed by destination, time range, seats required, and women-only toggle.
  - Host approval hub: Accept or Decline seat requests.
  - Automatic status transition to **FULL** when capacity is reached.

- **Module C: Driver Directory & Booking Assistance**
  - Standby zone filtering (Gate 1, Gate 2/Metro, Library, Hostels, Station).
  - Driver onboarding form for campus rickshaw registration.
  - Student review and rating modal.

- **Module D: Coordination, Alerts & Pipeline**
  - Real-time notification drawer (seat requested, seat approved, pool full).
  - Lifecycle state tracker: `LOOKING FOR CO-RIDERS` ➔ `FULL` ➔ `DEPARTED` ➔ `COMPLETED`.

- **Module E: Admin & Proctor Control Panel**
  - Issue and revoke "Campus Security Badges" for registered drivers.
  - Content moderation: Delete outdated or expired ride posts.
  - Real-time analytics: Total rides, seats shared, student pocket money saved (₹), and EV CO2 emissions reduction (kg).

- **Academic Presentation Deck & System Flowchart**
  - Embedded Viva Defense Tab reproducing the flowchart, database schema, and defense Q&A.

---

## 🚀 Running the Web Application

### Prerequisites
- Node.js (v18+ or v22+)
- Modern web browser (Chrome, Edge, Firefox, Safari)

### Commands
```bash
# Navigate to the project directory
cd c:\UniRide

# Install dependencies (already installed)
npm install

# Start local development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🎓 Viva Quick-Switch Personas
The application includes a persona switcher in the top-right navigation bar to test all user roles instantly without manual account creation:
1. **Priya Sharma** (Host Persona): 3rd Year B.Tech CSE, Sarojini Naidu Girls Hostel. Hosts the Sunday Morning Station Express.
2. **Rahul Verma** (Co-Rider Persona): 2nd Year B.Tech ECE, Raman Boys Hostel. Requests seats and reports lost items.
3. **Ananya Gupta** (Female Host Persona): 4th Year B.Arch, Gargi Girls Hostel. Hosts late-night library safe return pools.
4. **Prof. S. K. Mishra** (Campus Proctor / Admin Persona): Chief Campus Proctor. Approves driver security badges and moderates active pools.

---

## 🛠️ Tech Stack & Implementation Justification
- **Frontend**: React 18 with TypeScript — Type-safe component architecture.
- **Styling**: Tailwind CSS — High performance, mobile-first responsive cards for student smartphones.
- **Icons**: Lucide React — Modern UI icon set.
- **State Management**: Reactive React Context with LocalStorage sync — Sub-millisecond latency for live viva evaluation demonstrations.
- **External Communication**: WhatsApp Click-to-Chat URI protocol + HTML5 Tel protocol.
- **Animations & Delight**: Canvas Confetti for booking and creation celebrations.

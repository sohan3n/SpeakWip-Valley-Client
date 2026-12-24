# Speakwip Valley — Companion Web App

**Speakwip Valley** companion full-stack web app: the online half of a 100% offline English learning institute — course enrollment, dual sandbox payments, role-based dashboards, and an AI-powered 4-skills Practice Studio.

## 🔗 Live Links

| | |
|---|---|
| **Live Frontend** | https://speakwip-valley.vercel.app |
| **Live Backend API** | https://speakwip-valley-server.onrender.com |
| **API Health Check** | https://speakwip-valley-server.onrender.com/api/health |
| **Client Repo** | https://github.com/sohan3n/SpeakWip-Valley-Client |
| **Server Repo** | https://github.com/sohan3n/SpeakWip-Valley-Server |

## 🎯 Problem Statement

Speakwip Valley is a 100% offline English learning institute based in **Hathazari, Chattogram, Bangladesh**, serving especially Madrasa students who often have limited connectivity. This companion platform extends those offline cohorts with structured course enrollment, dual sandbox payments, role-based dashboards, and AI-powered 4-skills practice tools — so the in-person cohort keeps working online without ever requiring students to abandon their offline routine.

## 👥 3 User Roles & Dashboards

| Role | Dashboard | Capabilities |
|---|---|---|
| **Student** (default on signup) | `/dashboard/student` | Enrollment & payment history, cohort access-code redemption, profile editing, and the gated Practice Studio (Tools Locked/Unlocked states). |
| **Instructor** | `/dashboard/instructor` | Courses & resources CRUD, enrollment status management (`pending → paid → approved → completed / cancelled`) for their own courses only. |
| **Admin** | `/dashboard/admin` | KPI overview with Recharts visualization, user role management, block/unblock with instant cutoff, one-click tools-access grant/revoke, offline cohort access-code generator, and the full payments ledger. |

## ✨ Key Features

### Core hiring features
- **Email/password auth with email verification + Google Login**, served from an `HttpOnly` cookie JWT
- **Protected private routes** with role-based redirect (`ProtectedRoute` + `allowedRoles`)
- **Server-side search / filter / sort / pagination on `/courses`** (the client never fetches the full catalog to filter it)
- **Zod validation** on both client forms and server payloads
- **Dual sandbox payments**: **SSLCommerz (BDT)** and **Stripe (USD)**
- **Light & Dark themes** (next-themes) and a **fully responsive** mobile / tablet / desktop layout

### 4-Skills AI Practice Studio (`/practice`)

- **Smart Flashcards (`/practice/flashcards`)** — Quizlet-style decks created from a manual word, a pasted list, or a textbook **photo OCR (Gemini Vision)**. Bangla meanings & examples are cached in MongoDB, with a **3-step audio fallback: UK MP3 → US/any MP3 → Web Speech `en-GB`**, plus a favorites star and a mastery toggle.
- **Reading & Listening Studio (`/practice/stories`)** — CEFR-graded stories (`A1`–`C2`) with **Select-to-Translate ONLY** (no full-page Bangla button; the popover dismisses automatically on outside click), a comprehension quiz, and an `en-GB` listening player with `0.75x / 1x / 1.25x` speeds.
- **Writing Evaluator (`/practice/writing`)** — grammar, vocabulary, and coherence scoring with inline corrections and an improved version of your text.
- **AI Speaking Tutor (`/practice/speaking` + global floating bottom-right widget)** — multi-select `A1`–`C2` CEFR chips, browser mic input, British read-aloud, and 3 header controls (Minimize, Open Full View, Close).

### 🔓 3 Tools Unlock Paths
1. **Paid course enrollment**
2. **Tools-Only Pass** — `499 BDT / $5 USD`
3. **Offline Cohort Access Code** or a direct **Admin grant**

## 🔐 Security Design Decision: Why `HttpOnly` Cookie JWT + Live DB Sync?

Speakwip Valley stores the Express-issued JWT inside an **`HttpOnly` cookie** (`swv_token`, with `Secure` + `SameSite=None` in production) and performs a **live MongoDB user sync** inside `verifyToken` on every private request — instead of storing the token in `localStorage`:

1. **XSS can't steal the session.** `document.cookie` cannot read `HttpOnly` cookies, so an injected script can never exfiltrate the JWT — the classic localStorage-token theft vector is closed off at the browser level.
2. **Instant cutoff, no token expiry wait.** Because `verifyToken` re-reads the user document from MongoDB on every request, an Admin blocking a user, changing their role, or revoking tools access takes effect **immediately** — an old, still-valid JWT can't outlive the block. `localStorage` tokens would keep full access until expiry (here, 7 days).

## 🛠 Tech Stack

Verified from `package.json`:

- **Next.js 16 (App Router) + React 19** — TypeScript
- **Tailwind CSS v4** + **shadcn/ui (Base UI)** primitives
- **Recharts** (admin KPI charts) · **Framer Motion** (motion) · **Sonner** (toasts)
- **React Hook Form + Zod** (forms & validation)
- **next-themes** (light/dark) · **lucide-react** (icons) · **@react-oauth/google** (Google Login)

## 🧪 Test Reviewer Accounts

All three accounts are seeded with `isVerified: true` and ready to log in immediately:

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@speakwipvalley.com` | `Admin@123` |
| **Instructor** | `instructor@speakwipvalley.com` | `Instructor@123` |
| **Student** (tools unlocked) | `student@speakwipvalley.com` | `Student@123` |

## 🚀 Local Setup

```bash
# 1. Clone
git clone https://github.com/sohan3n/SpeakWip-Valley-Client.git
cd SpeakWip-Valley-Client

# 2. Install
npm install

# 3. Environment — create .env.local with these variable names only
#    (values are yours; never commit .env.local)
#      NEXT_PUBLIC_API_URL        # e.g. http://localhost:5000 (your server URL)
#      NEXT_PUBLIC_GOOGLE_CLIENT_ID  # optional — hides the Google button if absent

# 4. Run the dev server (also start the server repo — see its README)
npm run dev

# 5. Production build
npm run build
```

> The backend must be running (locally or on Render) for auth and data to load. Seeded reviewer logins are in the section above.

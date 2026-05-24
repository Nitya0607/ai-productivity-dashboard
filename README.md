# Prodify — AI Productivity Dashboard

A production-grade, highly secure AI productivity dashboard built with Next.js 15, Supabase, and the Google Gemini 1.5 Flash API. Prodify combines tasks, streak-based habits, and reflective journaling with daily AI briefings, sentiment analysis, and intelligent prioritization recommendations under strict security, privacy, and compliance guards.

## Live Demo
[Deploy Link] | Demo account email: `demo@prodify.app` | Password: `demo1234`

---

## Features

- **Dynamic Task Manager**: Create, prioritize, and structure tasks. Features an **AI Focus Coach** that analyzes active tasks to recommend a single, highest-priority task with logical reasoning.
- **Streak-Based Habit Tracker**: Track daily routines with automated current/longest streak multipliers and interactive 28-day compliance heatmaps.
- **Reflective Journaling**: Capture daily thoughts on a writing canvas and get **AI Journal Insights** translating text into mood sentiment classifications (positive, neutral, negative) and supportive mental advice.
- **Daily AI Briefing**: A personalized morning briefing summarizing outstanding urgent tasks, habit progress, and recent journal mood metrics to set daily momentum.
- **Analytics & Scoring**: Visualizes daily task activity (Recharts Line), habit compliance grids (Recharts Bar), and custom SVG 14-day mood calendar nodes next to a 0-100 weighted productivity score card.
- **Compliance & Privacy Controls**: Offers single-click JSON personal data archive exports (securely rate-limited to once per hour) and absolute right-to-be-forgotten cascading account deletions.
- **Strict Visual Design System**: Zero-shadows, pure-white cards, flat borders, Geist-Sans typography, and indigo/emerald accenting.

---

## Tech Stack

| Layer | Technology | Description |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 App Router | Optimized SSR/ISR routing with Turbopack standalone builds |
| **Language** | TypeScript (strict) | Strong typing on schema, forms, and API models |
| **Styling** | Tailwind CSS v4 | High-contrast visual controls, transitions, and layout shells |
| **Database** | Supabase (PostgreSQL) | Secure Postgres engine with transactional integrity |
| **Auth** | Supabase Auth (`@supabase/ssr`) | HttpOnly cookie-based session verification (no localStorage) |
| **AI Processing** | Google Gemini 1.5 Flash | Highly optimized JSON-mime schema generation |
| **Hosting** | Vercel | Standalone node runtime deployment |

---

## Security Architecture

Prodify is engineered around a comprehensive threat model to ensure absolute security and compliance:
- **Zero API Key Leakage**: The `GEMINI_API_KEY` and Supabase Service Role credentials are only read in server-side API routes and server actions, never appearing in client bundles.
- **Strict Content Security Policy (CSP)**: Blocks clickjacking and loading of external scripts/connections. Restricts backend traffic exclusively to the app domain, Supabase host, and Gemini API endpoint.
- **Row Level Security (RLS)**: Enforced on all 7 database tables. All reads/writes isolate records via authenticated server-session `user_id` values, supplemented by application-level owner assertion.
- **Input Sanitization**: Cleans and strips user text before injecting inputs into prompt templates to prevent prompt injection.
- **AI Quota Rate Limiting**: Server-side checks restrict users to **20 AI calls per day**, tracked atomically to mitigate billing abuse and denial of service.
- **Immutable Audit Trails**: Captures critical actions (such as account deletions, security logins, and data exports) in a secure database-level log.

---

## Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/ai-productivity-dashboard.git
cd ai-productivity-dashboard
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Create a `.env.local` file in the root directory:
```bash
cp .env.example .env.local
```
Configure the variables inside:
```ini
# Private Server-Side API Keys
GEMINI_API_KEY=your_google_gemini_api_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Public Client-Side Configurations
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Provision the Database Schema
1. Open your project dashboard in **Supabase**.
2. Navigate to the **SQL Editor** tab.
3. Open a new query, paste the complete contents of [supabase/schema.sql](file:///c:/Users/91984/Desktop/ai-productivity-dashboard/supabase/schema.sql), and click **Run**.
4. This instantly configures all 7 tables, RLS permissions, trigger automations, and RPC helpers.

### 5. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to verify the dashboard is running!

---

## System Architecture

```mermaid
graph TD
    A[Client UI - Browser] -->|Session Cookies| B[Next.js App Server Router]
    B -->|Check requireAuth| C{Session Valid?}
    C -->|No| D[Redirect to /login]
    C -->|Yes| E[Render Server Components]
    E -->|Anon Client - RLS| F[(Supabase PostgreSQL)]
    E -->|GET/POST API routes| G[Server-Side Controllers]
    G -->|Sanitize Input| H[Validate Quota Limit]
    H -->|Service Client| F
    H -->|GoogleGenerativeAI Client| I[Google Gemini API]
    G -->|Log Action| J[Write Audit Log]
    J -->|Service Client| F
```

---

## Environment Variables Reference

| Variable Name | Scope | Purpose |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Server-only | Private credential used to interact with Gemini 1.5 Flash |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Private admin key used to run audit logs and user purges |
| `NEXT_PUBLIC_SUPABASE_URL` | Universal | Public host URL pointing to your Supabase project instance |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Universal | Public key used to connect to client-side Supabase endpoints |
| `NEXT_PUBLIC_APP_URL` | Universal | Origin URL matching your active server deployment |

---

## License

This project is licensed under the [MIT License](LICENSE).

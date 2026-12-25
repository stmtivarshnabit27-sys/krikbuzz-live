# Krikbuzz Live
A mobile-first simulated cricket match centre. React/Vite, Express, PostgreSQL, WebSocket, optional Gemini. Single backend instance only. Read ARCHITECTURE.md before the walkthrough.

## Local setup
1. Install Node.js 22+, Git, VS Code and PostgreSQL (or create a managed PostgreSQL database).
2. Open this folder in VS Code. Run `npm install` from the root (requires internet).
3. Copy `server/.env.example` to `server/.env`, and `client/.env.example` to `client/.env`. Set DATABASE_URL to your actual database connection string. Set JWT_SECRET to a random secret of at least 32 characters. Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) for the admin account. Never commit .env. Set CLIENT_ORIGIN to the frontend origin (no trailing slash). Set GEMINI_API_KEY to enable AI; choose a model available to your key via GEMINI_MODEL. Without it, commentary and moderation use deterministic fallbacks; this is NOT full AI functionality.
4. Run `npm run dev` from root. Open http://localhost:5173. API http://localhost:4000/api/health. Tables and demo match are created automatically. Sign up in the UI to predict, chat and ask. Admin logs in with the configured credentials; never publish real admin credentials. For reviewers, create a separate fan account and put its test credentials in the submission if appropriate, not a privileged account.
5. `npm test` runs game unit tests. `npm run build` builds the frontend. These tests do not verify a live deployment.

## Deploy
- Create a new public GitHub repository after the brief unlock date. Push this project, not .env or node_modules.
- Provision managed PostgreSQL with persistent storage; use its connection URL and required TLS settings. Deploy `server` as a **persistent** Node web service (e.g. Render paid instance). Build from repository root `npm install`, start `npm run start`, Node 22+, set DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, CLIENT_ORIGIN, GEMINI_API_KEY and GEMINI_MODEL in hosting secrets. PORT is supplied by host. Use a plan that stays running through Jan 31; free tiers may sleep and break the simulator. One instance only.
- Deploy `client` to Vercel with root directory `client`, Vite preset, output `dist`; set VITE_API_URL to the HTTPS backend origin (no trailing slash). Set backend CLIENT_ORIGIN to the exact deployed frontend origin; restart/redeploy as needed. WebSocket uses wss automatically. Verify in incognito and leave both services and DB running through Jan 31.
- Test signup/login, live score, prediction before over starts, chat in two browsers, Ask, reconnect and API health. Check server logs and AI quota. No live deployment or load test has been performed by the author of this starter.

## API
GET /api/health; POST /api/auth/signup {email,password,name}; POST /api/auth/login {email,password}; GET /api/matches; GET /api/matches/demo/balls?since=0; WS /ws?matchId=demo&since=0; POST /api/matches/demo/predictions {innings,over,bucket}; GET /api/matches/demo/leaderboard; GET/POST /api/matches/demo/chat (POST {text}); POST /api/matches/demo/ask {question}; POST /api/matches/demo/simulate (admin). Protected routes use `Authorization: Bearer <token>`. Over numbers are 1-based; predict current over before first ball, otherwise next over. Buckets 0-5, 6-10, 11+. Next bucket cycles 0-5 → 6-10 → 11+ → 0-5. Scores reset after both innings; ball history remains.

## Feature status and limitations
Implemented: auth/roles, persistent balls, scoreboard, replay and broadcast, predictions and scoring, leaderboard, chat and rate limit, AI commentary and moderation when key set, grounded deterministic Ask, responsive UI, basic tests. Ask uses fixed supported intents and stored score, not an LLM; unknown questions are refused. Commentary uses ball data only but model output is not formally verified. AI moderation fails closed when configured; without a key only a basic word filter is used. No Redis, PWA, push, voice or AI innings summary implemented. No load test, full contract suite or production security audit yet. Chat rate limits are in memory; single instance only. Simulator is simplified: all deliveries legal, no extras, no chase target; match loops. See architecture for further limits.

## AI usage log
- AI assisted with initial architecture, code, documentation and tests. Review and record your own changes, testing and AI usage honestly before submission. Gemini is used for commentary and chat moderation when configured. Ask is deterministic and grounded in database state. Do not claim features or tests you have not verified.

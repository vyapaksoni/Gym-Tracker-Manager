# EnergyFitness — Gym Management & Fitness Tracking

A full-featured offline gym management mobile app (iOS & Android) built with Expo React Native. Works completely offline using AsyncStorage for local data persistence. Optional cloud sync and user authentication when the API server is configured.

## Run & Operate

- `pnpm --filter @workspace/gym-app run dev` — run the Expo app
- `pnpm --filter @workspace/api-server run dev` — run the API server (cloud sync + auth)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo SDK 54, Expo Router (file-based routing)
- State: React Context + AsyncStorage (offline-first, no backend)
- UI: React Native StyleSheet, @expo/vector-icons (Feather)
- Fonts: Inter (400/500/600/700 via @expo-google-fonts/inter)
- Auth: JWT (jsonwebtoken + bcryptjs) via Express API, token stored in AsyncStorage

## Where things live

- `artifacts/gym-app/` — Expo mobile app
- `artifacts/gym-app/app/(tabs)/` — Main tab screens (index, members, workouts, challenges, more)
- `artifacts/gym-app/app/(auth)/` — Sign In / Sign Up screens
- `artifacts/gym-app/app/profile.tsx` — User profile screen (edit name/phone, view join date, sign out)
- `artifacts/gym-app/app/member/` — Member add/edit and detail stack screens
- `artifacts/gym-app/context/AppContext.tsx` — All global gym state, AsyncStorage persistence, CRUD ops
- `artifacts/gym-app/context/AuthContext.tsx` — Auth state (user, token), sign in/up/out, profile update
- `artifacts/gym-app/types/index.ts` — TypeScript types for all entities
- `artifacts/gym-app/data/workouts.ts` — Static exercise library (27 exercises)
- `artifacts/gym-app/constants/colors.ts` — Dark athletic theme (orange #FF5E1A on black #0A0A0A)
- `artifacts/api-server/src/routes/auth.ts` — Auth API routes (signup, signin, me, profile)
- `lib/db/src/schema/users.ts` — users table (id, fullName, email, phone, passwordHash, joinDate)

## Cloud Sync (optional)

Set these env vars as Replit Secrets to enable cloud sync with the API server:

| Secret | Description |
|--------|-------------|
| `EXPO_PUBLIC_API_URL` | Base URL of the API server, e.g. `https://your-repl.replit.app` |
| `EXPO_PUBLIC_API_KEY` | Must match `SYNC_API_KEY` set on the API server |
| `SYNC_API_KEY` | Server-side key protecting the sync endpoint |
| `JWT_SECRET` | Secret for signing JWTs (set a long random string in production) |

Without `EXPO_PUBLIC_API_URL` + `EXPO_PUBLIC_API_KEY`, the app runs fully offline and sync is silently disabled. Both are required — the sync indicator is hidden when either is missing.

**Auth also requires** `EXPO_PUBLIC_API_URL` to be set. Without it, auth screens are skipped and the app runs in offline-only mode (no login required). The API server uses a dev fallback for `JWT_SECRET` if not set, but always set it in production.

## Architecture decisions

- **Offline-first with AsyncStorage**: All data persists locally via AsyncStorage JSON. Works 100% offline; sync is purely additive.
- **Cloud sync (last-write-wins)**: `POST /api/sync` sends full local state; server returns authoritative merged state; mobile merges returned data into AsyncStorage. Conflict resolution is via `updatedAt` timestamp — most recent write wins.
- **Auth (gated by API_URL)**: If `EXPO_PUBLIC_API_URL` is not set, auth is bypassed entirely. When set, the app shows Sign In/Up screens; JWT stored in AsyncStorage; on app start it attempts to refresh profile from server, falls back to local session if offline.
- **User account vs. gym member**: Auth user (`AuthContext`) is the logged-in app account (name, email, phone, join date). Gym members (`AppContext`) are the gym management records (subscription, goals, measurements). They are separate entities.
- **Admin/Member role**: Default role is `member`. Admin access requires entering PIN (default `1234`) in the More tab.
- **Static workout library**: Exercise data lives in `data/workouts.ts` (not in AsyncStorage) — exercises are app-level content, not user data.
- **Sample data bootstrapped at first launch**: Default members, plans, challenges and attendance records are seeded on first app load and then persisted to AsyncStorage.

## Auth API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/signup` | — | Create account → returns JWT + user |
| POST | `/api/auth/signin` | — | Login → returns JWT + user |
| GET | `/api/auth/me` | Bearer | Get current user profile |
| PUT | `/api/auth/profile` | Bearer | Update name + phone |

## Product

- **Dashboard**: Today's check-ins, member stats overview, renewal alerts (7-day / 3-day warning), quick action grid, active challenges preview, sync indicator
- **Members**: Searchable/filterable member list; add, edit, delete, suspend members; full profile with goals, measurements, attendance stats
- **Workouts**: Library of 27 exercises across 8 muscle groups with expandable tips; filter by category and difficulty
- **Challenges**: Admin-created challenges with participant leaderboards; members can join challenges and track progress; gold/silver/bronze rank display
- **More**: Profile card → tap to view/edit profile; Attendance check-in + streak tracking, fitness goals with progress bars, body measurements display, nutrition logging; Admin PIN access; Account sign-out

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Auth is gated on `EXPO_PUBLIC_API_URL` being set — without it the app skips auth entirely and is fully offline (existing offline behaviour preserved).
- JWT_SECRET has a dev fallback (`"energyfitness-dev-secret"`). Always set it as a proper Replit Secret for production deployments.
- expo-router typed routes: `(auth)` route group uses `as never` casts in TypeScript until the next `expo start` regenerates `.expo/types/router.d.ts`.
- Run `pnpm --filter @workspace/gym-app run typecheck` to verify changes before restarting the workflow.
- The workout library (`data/workouts.ts`) is static; the app does NOT restart Metro for normal code changes — HMR handles them.
- Role toggle (Admin ↔ Member) lives in the top-right pill on the Dashboard screen.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `expo` skill for React Native patterns and Expo-specific guidance

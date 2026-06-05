# GymPro — Gym Management & Fitness Tracking

A full-featured offline gym management mobile app (iOS & Android) built with Expo React Native. Works completely offline using AsyncStorage for local data persistence.

## Run & Operate

- `pnpm --filter @workspace/gym-app run dev` — run the Expo app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo SDK 54, Expo Router (file-based routing)
- State: React Context + AsyncStorage (offline-first, no backend)
- UI: React Native StyleSheet, @expo/vector-icons (Feather)
- Fonts: Inter (400/500/600/700 via @expo-google-fonts/inter)

## Where things live

- `artifacts/gym-app/` — Expo mobile app
- `artifacts/gym-app/app/(tabs)/` — Main tab screens (index, members, workouts, challenges, more)
- `artifacts/gym-app/app/member/` — Member add/edit and detail stack screens
- `artifacts/gym-app/context/AppContext.tsx` — All global state, AsyncStorage persistence, CRUD ops
- `artifacts/gym-app/types/index.ts` — TypeScript types for all entities
- `artifacts/gym-app/data/workouts.ts` — Static exercise library (27 exercises)
- `artifacts/gym-app/constants/colors.ts` — Dark athletic theme (orange #FF5E1A on black #0A0A0A)

## Architecture decisions

- **Offline-first with AsyncStorage**: No backend or database — all data persists via AsyncStorage JSON. This enables full offline use per the requirements.
- **Admin/Member role toggle**: Role is stored in AsyncStorage and can be switched via the pill button on the dashboard for demo purposes.
- **Static workout library**: Exercise data lives in `data/workouts.ts` (not in AsyncStorage) — exercises are app-level content, not user data.
- **Sample data bootstrapped at first launch**: Default members, plans, challenges and attendance records are seeded on first app load and then persisted to AsyncStorage.

## Product

- **Dashboard**: Today's check-ins, member stats overview, renewal alerts (7-day / 3-day warning), quick action grid, active challenges preview
- **Members**: Searchable/filterable member list; add, edit, delete, suspend members; full profile with goals, measurements, attendance stats
- **Workouts**: Library of 27 exercises across 8 muscle groups with expandable tips; filter by category and difficulty
- **Challenges**: Admin-created challenges with participant leaderboards; members can join challenges and track progress; gold/silver/bronze rank display
- **More**: Attendance check-in + streak tracking, fitness goals with progress bars, body measurements display, nutrition logging (calories/protein/carbs/fats/water)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- This is a **frontend-only** Expo app — no Express backend, no OpenAPI spec, no codegen. Data lives in AsyncStorage.
- Run `pnpm --filter @workspace/gym-app run typecheck` to verify changes before restarting the workflow.
- The workout library (`data/workouts.ts`) is static; the app does NOT restart Metro for normal code changes — HMR handles them.
- Role toggle (Admin ↔ Member) lives in the top-right pill on the Dashboard screen.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `expo` skill for React Native patterns and Expo-specific guidance

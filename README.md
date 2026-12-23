# Welland | Furniture & Doors

Full-stack Indian furniture storefront with a golden-hour sliding showroom hero, curved drag-inertia room gallery, reversible Three.js 3D showroom walkthrough, furniture configurators, Google sign-in, Starter Tier Firestore order requests, and an RBAC-protected admin dashboard.

## Firebase Configuration
This app connects to:
- **Project ID:** `gen-lang-client-0382660857`
- **Firestore Database ID:** `ai-studio-8493ee8e-4f2f-44b9-9f86-e4eff5ad4670`
- **Auth Provider:** Google Sign-In (`signInWithPopup`)

Security rules are defined in `/firestore.rules` (deployed via AI Studio `DeployRules`) and schema documented in `/firebase-blueprint.json` and `/security_spec.md`.

## One-Time Owner Admin Setup
Admin access is locked by default (never granted to the first visitor or via client flags):
1. Sign in with Google at `/login`.
2. Visit `/account` → **Profile & UID** and copy your Firebase Auth UID.
3. In Firebase Console → Firestore Database (`ai-studio-8493ee8e-4f2f-44b9-9f86-e4eff5ad4670`), create document:
   - Path: `/staff/<YOUR_UID>`
   - Fields: `{ "uid": "<YOUR_UID>", "email": "<YOUR_EMAIL>", "role": "owner", "active": true }`
4. Open `/admin` and click **Import sample catalogue** to seed the 74-item catalogue into Firestore idempotently (existing edits are preserved).

## Operational Mode (Starter Tier)
- Checkout creates a real Firestore document in `/orderRequests/{requestId}` with `status: "pending_review"` and `paymentStatus: "cod_pending"`.
- Duplicate clicks reuse a stable `requestId` so duplicate requests are not created.
- No online card charges or unverified payment callbacks are active.

## Scripts
- `npm run dev` — start development server on port 3000
- `npm run lint` — TypeScript type check (`tsc --noEmit`)
- `npm run build` — production Vite build

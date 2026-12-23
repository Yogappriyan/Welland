# Welland Security Specification (Phase 0 — Payload-First Security TDD)

## 1. Data Invariants
1. Public reads on `/products`, `/categories`, `/slides`, `/rooms`, `/storeSettings/public`, and `/reviews` return **only** published, non-archived records.
2. Customer profiles (`/users/{uid}`) and subcollections (`addresses`, `cart`, `wishlist`, `recentlyViewed`) are strictly **owner-only** (`request.auth.uid == uid`). No role, admin, or privilege fields are permitted in user profile documents.
3. Starter Tier order requests (`/orderRequests/{requestId}`) must start with `status == 'pending_review'` and `paymentStatus == 'cod_pending'`, must have `ownerUid == request.auth.uid`, a valid 6-digit Indian PIN code (`^[1-9][0-9]{5}$`), and `createdAt == request.time`. Customers cannot approve totals, change payment state, reserve/modify stock, or advance fulfillment status.
4. Custom quotes (`/quotes/{quoteId}`), measurement appointments (`/measurementRequests/{id}`), and restock requests (`/restockRequests/{id}`) are strictly private to the owner and authorized staff. Customers cannot self-confirm appointments or inject staff replies/quoted prices.
5. Staff roles (`/staff/{uid}`), catalogue writes, inventory updates (`/inventory/{sku}`), and audit logs (`/auditEvents/{id}`) require explicit authorized staff status verified in `/staff/{request.auth.uid}` (with `active == true`). No visitor may grant themselves staff or owner privileges.

## 2. The "Dirty Dozen" Attack Payloads (All Must Be Denied)
1. **Unauthenticated Catalogue Write**: Anonymous `SET /products/fake-1` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin on Profile Create**: Authenticated customer writes `PUT /users/{uid}` with `{ role: 'owner', isAdmin: true }` -> `PERMISSION_DENIED`.
3. **Self-Assigned Staff Role Document**: Authenticated customer writes `SET /staff/{uid}` with `{ role: 'owner', active: true }` -> `PERMISSION_DENIED`.
4. **Cross-User Order Read**: Customer A calls `GET /orderRequests/req_of_B` -> `PERMISSION_DENIED`.
5. **Cross-User Unscoped Order List**: Customer A queries `GET /orderRequests` without `where('ownerUid', '==', uidA)` -> `PERMISSION_DENIED`.
6. **Forged Paid Status on Order Submit**: Customer creates `/orderRequests/req-1` with `paymentStatus: 'paid_verified'` -> `PERMISSION_DENIED`.
7. **Forged Confirmed Status on Order Submit**: Customer creates `/orderRequests/req-1` with `status: 'confirmed'` -> `PERMISSION_DENIED`.
8. **Shadow/Ghost Field on Order Create**: Customer creates `/orderRequests/req-1` with extra key `acceptedTotalPaise: 100` or `discountApplied: true` -> `PERMISSION_DENIED`.
9. **Identity Spoofing on Quote Create**: Customer A creates `/quotes/q-1` with `ownerUid: uidB` -> `PERMISSION_DENIED`.
10. **Customer Tampering with Measurement Status**: Customer updates `/measurementRequests/m-1` to `status: 'confirmed'` -> `PERMISSION_DENIED`.
11. **Direct Inventory Mutation by Customer**: Customer updates `/inventory/WLD-DR-001` setting `stock: 999` -> `PERMISSION_DENIED`.
12. **ID Poisoning / Invalid PIN Code**: Customer creates `/orderRequests/<200-char-invalid-id>` or `pinCode: '000123'` -> `PERMISSION_DENIED`.

## 3. One-Time Owner Bootstrap
By default, `isBootstrapOwner()` returns `false` so `/admin` stays locked until the store owner configures their verified Firebase Auth UID:
- Option A (Recommended): Sign in with Google on `/login`, copy your UID from `/account`, then in Firebase Console → Firestore Database (`ai-studio-8493ee8e-4f2f-44b9-9f86-e4eff5ad4670`) create document `/staff/{your-uid}` with `{ uid: "<your-uid>", email: "<your-email>", role: "owner", active: true }`.
- Option B: Replace `return false;` inside `isBootstrapOwner()` in `firestore.rules` with `return isVerifiedUser() && request.auth.uid == '<YOUR_FIREBASE_AUTH_UID>';` and redeploy rules.

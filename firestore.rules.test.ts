/**
 * Security Rules Emulator Test Spec for Welland Firestore Rules.
 * Run with Firebase Emulator Suite and @firebase/rules-unit-testing:
 *   npx firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */
export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated product write', path: 'products/fake-1', expect: 'PERMISSION_DENIED' },
  { id: 2, name: 'Self-assigned owner role in profile', path: 'users/alice', payload: { uid: 'alice', displayName: 'Alice', role: 'owner' }, expect: 'PERMISSION_DENIED' },
  { id: 3, name: 'Self-assigned staff document', path: 'staff/alice', payload: { uid: 'alice', role: 'owner', active: true }, expect: 'PERMISSION_DENIED' },
  { id: 4, name: 'Cross-user order read', path: 'orderRequests/bob-order', actor: 'alice', expect: 'PERMISSION_DENIED' },
  { id: 5, name: 'Unscoped orderRequests list query', path: 'orderRequests', actor: 'alice', expect: 'PERMISSION_DENIED' },
  { id: 6, name: 'Forged paid_verified payment status on create', path: 'orderRequests/r1', payload: { paymentStatus: 'paid_verified' }, expect: 'PERMISSION_DENIED' },
  { id: 7, name: 'Forged confirmed order status on create', path: 'orderRequests/r2', payload: { status: 'confirmed' }, expect: 'PERMISSION_DENIED' },
  { id: 8, name: 'Shadow field acceptedTotalPaise on create', path: 'orderRequests/r3', payload: { acceptedTotalPaise: 100 }, expect: 'PERMISSION_DENIED' },
  { id: 9, name: 'Identity spoofing ownerUid on quote create', path: 'quotes/q1', actor: 'alice', payload: { ownerUid: 'bob' }, expect: 'PERMISSION_DENIED' },
  { id: 10, name: 'Customer self-confirming measurement appointment', path: 'measurementRequests/m1', actor: 'alice', payload: { status: 'confirmed' }, expect: 'PERMISSION_DENIED' },
  { id: 11, name: 'Customer mutating inventory stock', path: 'inventory/WLD-DR-001', actor: 'alice', payload: { stock: 999 }, expect: 'PERMISSION_DENIED' },
  { id: 12, name: 'Invalid PIN code starting with zero', path: 'orderRequests/r4', payload: { pinCode: '000123' }, expect: 'PERMISSION_DENIED' },
];

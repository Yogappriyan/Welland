import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  deleteDoc,
} from 'firebase/firestore';
import {
  db,
  auth,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  CartItem,
  CustomQuote,
  HeroSlide,
  MeasurementRequest,
  OrderRequest,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductReview,
  PublicStoreSettings,
  RestockRequest,
  SavedAddress,
  StaffRole,
} from '../types/store';
import {
  INITIAL_CATEGORIES,
  INITIAL_HERO_SLIDES,
  INITIAL_PRODUCTS,
  INITIAL_ROOM_SCENES,
  DEFAULT_STORE_SETTINGS,
} from '../data/catalogue';
import { resolveImageUrl } from '../data/assets';
import { truncate } from '../utils/format';

function normalizeProductImages(product: Product): Product {
  return {
    ...product,
    images: Array.isArray(product.images) ? product.images.map(resolveImageUrl) : [],
    variants: Array.isArray(product.variants)
      ? product.variants.map((v) =>
          v.imageUrl ? { ...v, imageUrl: resolveImageUrl(v.imageUrl) } : v
        )
      : [],
  };
}

function normalizeSlideImages(slide: HeroSlide): HeroSlide {
  return { ...slide, imageUrl: resolveImageUrl(slide.imageUrl) };
}

function normalizeOrderImages(order: OrderRequest): OrderRequest {
  return {
    ...order,
    items: Array.isArray(order.items)
      ? order.items.map((item) => ({ ...item, imageUrl: resolveImageUrl(item.imageUrl) }))
      : [],
  };
}

// -------- Public Catalogue Reads (bounded, safe fallback) --------
export async function fetchPublicCatalogue(): Promise<{
  products: Product[] | null;
  slides: HeroSlide[] | null;
  settings: PublicStoreSettings | null;
  source: 'firestore' | 'preview';
}> {
  try {
    const [prodSnap, slideSnap, settingsSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, 'products'),
          where('published', '==', true),
          where('archived', '==', false),
          limit(120)
        )
      ),
      getDocs(query(collection(db, 'slides'), where('published', '==', true), limit(20))),
      getDoc(doc(db, 'storeSettings', 'public')),
    ]);

    const products = prodSnap.empty
      ? null
      : prodSnap.docs.map((d) => normalizeProductImages(d.data() as Product));

    const slides = slideSnap.empty
      ? null
      : slideSnap.docs
          .map((d) => normalizeSlideImages(d.data() as HeroSlide))
          .sort((a, b) => a.order - b.order);

    const settings = settingsSnap.exists()
      ? (settingsSnap.data() as PublicStoreSettings)
      : null;

    return {
      products,
      slides,
      settings,
      source: products && products.length > 0 ? 'firestore' : 'preview',
    };
  } catch (error) {
    console.warn('Firestore public catalogue unavailable; falling back to bundled preview.', error);
    return { products: null, slides: null, settings: null, source: 'preview' };
  }
}

// -------- Staff Role Lookup --------
export async function fetchStaffRole(uid: string): Promise<StaffRole | null> {
  try {
    const snap = await getDoc(doc(db, 'staff', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (data?.active === true && ['owner', 'catalogue_editor', 'fulfillment_staff'].includes(data.role)) {
      return data.role as StaffRole;
    }
    return null;
  } catch {
    return null;
  }
}

// -------- Customer Profile & Private Subcollections --------
export async function upsertUserProfile(user: {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}) {
  const path = `users/${user.uid}`;
  try {
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        displayName: truncate(user.displayName || 'Welland Customer', 100),
        email: truncate(user.email || '', 160),
        photoURL: truncate(user.photoURL || '', 500),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserCart(uid: string): Promise<CartItem[]> {
  const path = `users/${uid}/cart`;
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'cart'), limit(40)));
    return snap.docs.map((d) => {
      const item = d.data() as CartItem;
      return { ...item, imageUrl: resolveImageUrl(item.imageUrl) };
    });
  } catch (error) {
    console.warn('Unable to load synced cart', error);
    return [];
  }
}

export async function saveCartItem(uid: string, item: CartItem): Promise<void> {
  const path = `users/${uid}/cart/${item.itemKey}`;
  try {
    await setDoc(doc(db, 'users', uid, 'cart', item.itemKey), {
      itemKey: item.itemKey,
      productId: truncate(item.productId, 80),
      slug: truncate(item.slug, 100),
      name: truncate(item.name, 120),
      sku: truncate(item.sku, 40),
      variantLabel: truncate(item.variantLabel, 120),
      finish: truncate(item.finish, 80),
      colorHex: truncate(item.colorHex, 20),
      imageUrl: truncate(resolveImageUrl(item.imageUrl), 500),
      unitPricePaise: Math.round(item.unitPricePaise),
      quantity: Math.min(25, Math.max(1, Math.round(item.quantity))),
      dimensionsLabel: truncate(item.dimensionsLabel, 80),
      configuration: item.configuration ?? {},
      isSample: Boolean(item.isSample),
      addedAt: item.addedAt || Date.now(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeCartItemRemote(uid: string, itemKey: string): Promise<void> {
  const path = `users/${uid}/cart/${itemKey}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cart', itemKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadUserWishlist(uid: string): Promise<string[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'wishlist'), limit(60)));
    return snap.docs.map((d) => d.id);
  } catch {
    return [];
  }
}

export async function setWishlistRemote(uid: string, productId: string, saved: boolean): Promise<void> {
  const path = `users/${uid}/wishlist/${productId}`;
  try {
    if (saved) {
      await setDoc(doc(db, 'users', uid, 'wishlist', productId), {
        productId,
        addedAt: Date.now(),
      });
    } else {
      await deleteDoc(doc(db, 'users', uid, 'wishlist', productId));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserAddresses(uid: string): Promise<SavedAddress[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'addresses'), limit(10)));
    return snap.docs.map((d) => d.data() as SavedAddress);
  } catch {
    return [];
  }
}

export async function saveUserAddress(uid: string, addr: SavedAddress): Promise<void> {
  const path = `users/${uid}/addresses/${addr.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'addresses', addr.id), addr);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// -------- Starter Tier Order Requests (idempotent via requestId) --------
export async function submitOrderRequest(input: {
  requestId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressSnapshot: OrderRequest['addressSnapshot'];
  items: OrderRequest['items'];
  includeAssembly: boolean;
  customerNotes?: string;
  estimatedSubtotalPaise: number;
  isDemo: boolean;
}): Promise<OrderRequest> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in with Google before submitting your order request.');
  const path = `orderRequests/${input.requestId}`;

  // Idempotency check: if already written with this requestId, return it
  try {
    const existing = await getDoc(doc(db, 'orderRequests', input.requestId));
    if (existing.exists()) {
      return existing.data() as OrderRequest;
    }
  } catch {
    // Expected if denied on non-existent doc with restrictive get rule — proceed to create
  }

  const payload = {
    requestId: input.requestId,
    ownerUid: uid,
    customerName: truncate(input.customerName, 100),
    customerEmail: truncate(input.customerEmail, 160),
    customerPhone: truncate(input.customerPhone, 20),
    pinCode: input.addressSnapshot.pinCode.trim(),
    addressSnapshot: input.addressSnapshot,
    items: input.items.slice(0, 25),
    includeAssembly: input.includeAssembly,
    ...(input.customerNotes ? { customerNotes: truncate(input.customerNotes, 600) } : {}),
    estimatedSubtotalPaise: Math.max(0, Math.round(input.estimatedSubtotalPaise)),
    status: 'pending_review' as OrderStatus,
    paymentStatus: 'cod_pending' as PaymentStatus,
    isDemo: input.isDemo,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orderRequests', input.requestId), payload);
    return {
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyOrders(uid: string): Promise<OrderRequest[]> {
  const path = 'orderRequests';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return normalizeOrderImages({
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : String(data.createdAt || ''),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : String(data.updatedAt || ''),
      } as OrderRequest);
    }).sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOrderById(requestId: string): Promise<OrderRequest | null> {
  const path = `orderRequests/${requestId}`;
  try {
    const snap = await getDoc(doc(db, 'orderRequests', requestId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return normalizeOrderImages({
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : String(data.createdAt || ''),
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : String(data.updatedAt || ''),
    } as OrderRequest);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function cancelMyOrderRequest(requestId: string): Promise<void> {
  const path = `orderRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'orderRequests', requestId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// -------- Quotes, Measurements & Restock --------
export async function submitQuoteRequest(input: Omit<CustomQuote, 'ownerUid' | 'status' | 'createdAt' | 'quotedPricePaise' | 'expiresAt' | 'staffReply'>): Promise<CustomQuote> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in with Google to submit a made-to-measure quotation request.');
  const path = `quotes/${input.quoteId}`;
  const payload: Record<string, unknown> = {
    quoteId: input.quoteId,
    ownerUid: uid,
    itemType: truncate(input.itemType, 60),
    dimensionsSummary: truncate(input.dimensionsSummary, 180),
    material: truncate(input.material, 80),
    finish: truncate(input.finish, 80),
    budgetRange: truncate(input.budgetRange, 60),
    pinCode: input.pinCode.trim(),
    contact: truncate(input.contact, 120),
    notes: truncate(input.notes, 1000),
    status: 'requested',
    createdAt: serverTimestamp(),
  };
  if (input.widthMm) payload.widthMm = input.widthMm;
  if (input.heightMm) payload.heightMm = input.heightMm;
  if (input.thicknessMm) payload.thicknessMm = input.thicknessMm;
  if (input.hingeSide) payload.hingeSide = input.hingeSide;
  if (input.swingDirection) payload.swingDirection = input.swingDirection;

  try {
    await setDoc(doc(db, 'quotes', input.quoteId), payload);
    return {
      ...input,
      ownerUid: uid,
      status: 'requested',
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyQuotes(uid: string): Promise<CustomQuote[]> {
  try {
    const snap = await getDocs(query(collection(db, 'quotes'), where('ownerUid', '==', uid), limit(30)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : String(data.createdAt || ''),
      } as CustomQuote;
    }).sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'quotes');
  }
}

export async function submitMeasurementRequest(input: Omit<MeasurementRequest, 'ownerUid' | 'status' | 'createdAt' | 'staffNote'>): Promise<MeasurementRequest> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in with Google to request a site measurement.');
  const path = `measurementRequests/${input.measurementId}`;
  const payload = {
    measurementId: input.measurementId,
    ownerUid: uid,
    pinCode: input.pinCode.trim(),
    addressSummary: truncate(input.addressSummary, 300),
    preferredDate: truncate(input.preferredDate, 20),
    preferredSlot: truncate(input.preferredSlot, 40),
    scope: truncate(input.scope, 200),
    contact: truncate(input.contact, 120),
    status: 'requested',
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'measurementRequests', input.measurementId), payload);
    return { ...input, ownerUid: uid, status: 'requested', createdAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyMeasurements(uid: string): Promise<MeasurementRequest[]> {
  try {
    const snap = await getDocs(query(collection(db, 'measurementRequests'), where('ownerUid', '==', uid), limit(20)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : String(data.createdAt || ''),
      } as MeasurementRequest;
    }).sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'measurementRequests');
  }
}

export async function submitRestockRequest(input: Omit<RestockRequest, 'ownerUid' | 'status' | 'createdAt'>): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in with Google to save a restock notification.');
  const path = `restockRequests/${input.id}`;
  try {
    await setDoc(doc(db, 'restockRequests', input.id), {
      ...input,
      ownerUid: uid,
      status: 'open',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchProductReviews(productId: string): Promise<ProductReview[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'reviews'), where('productId', '==', productId), where('published', '==', true), limit(20))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : String(data.createdAt || ''),
      } as ProductReview;
    });
  } catch {
    return [];
  }
}

// -------- Admin Operations (Protected by /staff/{uid} rules) --------
export async function adminFetchAllOrders(): Promise<OrderRequest[]> {
  const snap = await getDocs(query(collection(db, 'orderRequests'), limit(80)));
  return snap.docs.map((d) => {
    const data = d.data();
    return normalizeOrderImages({
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : String(data.createdAt || ''),
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : String(data.updatedAt || ''),
    } as OrderRequest);
  }).sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
}

export async function adminUpdateOrder(
  requestId: string,
  updates: { status?: OrderStatus; paymentStatus?: PaymentStatus; acceptedTotalPaise?: number; staffNotes?: string }
): Promise<void> {
  const uid = auth.currentUser?.uid;
  const path = `orderRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'orderRequests', requestId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    if (uid) {
      await setDoc(doc(db, 'auditEvents', `AUD-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`), {
        actorUid: uid,
        action: 'order_updated',
        targetId: requestId,
        summary: `Updated order ${requestId} (${updates.status ?? 'no status change'})`,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminFetchQuotes(): Promise<CustomQuote[]> {
  const snap = await getDocs(query(collection(db, 'quotes'), limit(60)));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : String(data.createdAt || ''),
    } as CustomQuote;
  }).sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
}

export async function adminReplyQuote(quoteId: string, data: { status: CustomQuote['status']; quotedPricePaise?: number; staffReply: string }): Promise<void> {
  try {
    await updateDoc(doc(db, 'quotes', quoteId), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `quotes/${quoteId}`);
  }
}

export async function adminFetchMeasurements(): Promise<MeasurementRequest[]> {
  const snap = await getDocs(query(collection(db, 'measurementRequests'), limit(60)));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : String(data.createdAt || ''),
    } as MeasurementRequest;
  }).sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
}

export async function adminUpdateMeasurement(measurementId: string, status: MeasurementRequest['status'], staffNote: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'measurementRequests', measurementId), { status, staffNote });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `measurementRequests/${measurementId}`);
  }
}

export async function adminSaveProduct(product: Product): Promise<void> {
  try {
    const normalized = normalizeProductImages(product);
    await setDoc(doc(db, 'products', product.id), {
      ...normalized,
      archived: Boolean(product.archived),
      pricePaise: Math.round(product.pricePaise),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${product.id}`);
  }
}

export async function adminSaveSlide(slide: HeroSlide): Promise<void> {
  try {
    await setDoc(doc(db, 'slides', slide.id), normalizeSlideImages(slide));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `slides/${slide.id}`);
  }
}

export async function adminSaveSettings(settings: PublicStoreSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'storeSettings', 'public'), settings);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'storeSettings/public');
  }
}

// Idempotent owner-only sample catalogue importer: never overwrites existing edited documents
export async function adminImportSampleCatalogue(): Promise<{ created: number; skipped: number }> {
  let created = 0;
  let skipped = 0;

  // Check existing product IDs so edits are preserved
  const existingSnap = await getDocs(query(collection(db, 'products'), limit(200)));
  const existingIds = new Set(existingSnap.docs.map((d) => d.id));

  const batchSize = 350;
  let batch = writeBatch(db);
  let opCount = 0;

  for (const prod of INITIAL_PRODUCTS) {
    if (existingIds.has(prod.id)) {
      skipped += 1;
      continue;
    }
    batch.set(doc(db, 'products', prod.id), prod);
    created += 1;
    opCount += 1;
    if (opCount >= batchSize) {
      await batch.commit();
      batch = writeBatch(db);
      opCount = 0;
    }
  }
  for (const cat of INITIAL_CATEGORIES) {
    batch.set(doc(db, 'categories', cat.id), cat, { merge: true });
    opCount += 1;
  }
  for (const slide of INITIAL_HERO_SLIDES) {
    batch.set(doc(db, 'slides', slide.id), slide, { merge: true });
    opCount += 1;
  }
  for (const room of INITIAL_ROOM_SCENES) {
    batch.set(doc(db, 'rooms', room.id), room, { merge: true });
    opCount += 1;
  }
  batch.set(doc(db, 'storeSettings', 'public'), DEFAULT_STORE_SETTINGS, { merge: true });
  await batch.commit();

  return { created, skipped };
}

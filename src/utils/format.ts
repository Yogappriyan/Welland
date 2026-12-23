export const PIN_CODE_REGEX = /^[1-9][0-9]{5}$/;
export const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export function formatINR(paise: number): string {
  const rupees = Math.round(paise) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}

export function cmToInches(cm: number): string {
  return (cm / 2.54).toFixed(1);
}

export function formatDimensions(
  d: { widthCm: number; depthCm: number; heightCm: number },
  unit: 'cm' | 'in' = 'cm'
): string {
  if (unit === 'in') {
    return `${cmToInches(d.widthCm)} × ${cmToInches(d.depthCm)} × ${cmToInches(d.heightCm)} in`;
  }
  return `${d.widthCm} × ${d.depthCm} × ${d.heightCm} cm`;
}

export function buildCartItemKey(
  productId: string,
  sku: string,
  configuration?: Record<string, string | number | boolean>
): string {
  if (!configuration || Object.keys(configuration).length === 0) {
    return `${productId}__${sku}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  }
  const sorted = Object.keys(configuration)
    .sort()
    .map((k) => `${k}:${String(configuration[k])}`)
    .join('|');
  let hash = 0;
  for (let i = 0; i < sorted.length; i += 1) {
    hash = (hash << 5) - hash + sorted.charCodeAt(i);
    hash |= 0;
  }
  return `${productId}__${sku}__${Math.abs(hash).toString(36)}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function createRefId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const stamp = Date.now().toString(36).slice(-5).toUpperCase();
  return `${prefix}-${stamp}-${rand}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isValidPinCode(pin: string): boolean {
  return PIN_CODE_REGEX.test(pin.trim());
}

export function isPinServiceable(pin: string, prefixes: string[]): boolean {
  const clean = pin.trim();
  if (!PIN_CODE_REGEX.test(clean)) return false;
  return prefixes.some((prefix) => clean.startsWith(prefix));
}

export function safeInternalPath(raw: string | null | undefined, fallback = '/'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  if (!raw.startsWith('/') || raw.startsWith('//')) return fallback;
  return raw;
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending_review: 'Pending store review',
  confirmed: 'Confirmed',
  in_production: 'In production',
  ready: 'Ready for dispatch',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
  installed: 'Installed',
  cancelled: 'Cancelled',
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  cod_pending: 'Payment on delivery',
  awaiting_acceptance: 'Awaiting price acceptance',
  paid_verified: 'Paid (verified)',
  refunded: 'Refunded',
  cancelled: 'Cancelled',
};

export function truncate(str: string, max: number): string {
  const clean = str.trim();
  return clean.length > max ? clean.slice(0, max) : clean;
}

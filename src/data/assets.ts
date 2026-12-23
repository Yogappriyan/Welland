/**
 * Permanent public image URLs served from /public/images/ on localhost dev,
 * vite preview, and Vercel production builds.
 */
export const WELLAND_IMAGES = {
  teakDoor: '/images/hero-teak-door.jpg',
  livingSofa: '/images/hero-living-sofa.jpg',
  bedroomBed: '/images/hero-bedroom-bed.jpg',
  wardrobeSliding: '/images/hero-wardrobe-sliding.jpg',
  diningGather: '/images/hero-dining-gather.jpg',
  timberJoinery: '/images/login-timber-joinery.jpg',
} as const;

export type WellandImageKey = keyof typeof WELLAND_IMAGES;

/**
 * Maps legacy /src/assets/images/* URLs (e.g. previously stored in Firestore
 * or localStorage) to the permanent /images/* public URLs.
 */
const LEGACY_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/hero_teak_door_1798025383812.jpg': WELLAND_IMAGES.teakDoor,
  '/src/assets/images/hero_living_sofa_1798025384293.jpg': WELLAND_IMAGES.livingSofa,
  '/src/assets/images/hero_bedroom_bed_1798025383833.jpg': WELLAND_IMAGES.bedroomBed,
  '/src/assets/images/hero_wardrobe_sliding_1798025383860.jpg': WELLAND_IMAGES.wardrobeSliding,
  '/src/assets/images/hero_dining_gather_1798025385881.jpg': WELLAND_IMAGES.diningGather,
  '/src/assets/images/login_timber_joinery_1798025383296.jpg': WELLAND_IMAGES.timberJoinery,
};

export function resolveImageUrl(url?: string): string {
  if (!url) return WELLAND_IMAGES.livingSofa;
  return LEGACY_IMAGE_MAP[url] ?? url;
}

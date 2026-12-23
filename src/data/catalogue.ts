import {
  Category,
  CustomProjectExample,
  HeroSlide,
  Product,
  PublicStoreSettings,
  RoomScene,
} from '../types/store';
import { WELLAND_IMAGES } from './assets';

export const SEARCH_SYNONYMS: Record<string, string[]> = {
  almirah: ['wardrobe', 'cupboard', 'closet', 'storage'],
  bureau: ['wardrobe', 'cupboard', 'chest', 'sideboard'],
  cupboard: ['wardrobe', 'almirah', 'cabinet', 'pantry'],
  wardrobe: ['almirah', 'cupboard', 'closet', 'sliding'],
  mandir: ['pooja', 'temple', 'shrine'],
  pooja: ['mandir', 'temple'],
  diwan: ['sofa', 'bench', 'daybed', 'lounger'],
  settee: ['sofa', 'loveseat'],
  cot: ['bed', 'bunk', 'frame'],
  chowki: ['stool', 'table', 'bench'],
  almari: ['wardrobe', 'cupboard', 'almirah'],
};

export const DEFAULT_STORE_SETTINGS: PublicStoreSettings = {
  brandName: 'Welland',
  legalNote: 'Sample preview catalogue with illustrative Indian rupee pricing. No real payments are collected in this preview.',
  currency: 'INR',
  deliveryFeePaise: 149900,
  freeDeliveryThresholdPaise: 5000000,
  assemblyFeePaise: 199900,
  gstPercent: 18,
  taxIncludedInPrices: true,
  serviceablePinPrefixes: ['11', '12', '20', '30', '38', '40', '41', '50', '56', '60', '64', '68', '70'],
  serviceableCities: ['Bengaluru', 'Mumbai', 'Pune', 'Hyderabad', 'Chennai', 'Delhi NCR', 'Ahmedabad', 'Jaipur', 'Kochi', 'Kolkata'],
  supportEmail: '',
  supportPhone: '',
  showroomAddress: '',
  showroomHours: 'Tuesday to Sunday, 10:30 AM – 7:30 PM IST (by appointment for custom consultations)',
  deliveryPolicy: 'Serviceable Indian PIN codes receive scheduled white-glove delivery. Orders placed through the preview create a store review request; final delivery windows are confirmed by staff after stock verification.',
  assemblyPolicy: 'Optional in-room carpenter assembly and door-frame fitting are quoted clearly at checkout. Hardware kits and care sheets accompany every flat-packed piece.',
  returnPolicy: 'Standard ready-to-ship pieces can be reviewed for return within 7 days of delivery if unused and in original packaging. Made-to-measure doors and custom cabinetry are built to order and non-returnable once approved.',
  carePolicy: 'Wipe solid teak, walnut, and oak with a dry soft cotton cloth. Keep away from direct monsoon moisture and harsh ammonia sprays. Re-oil matte timber annually to preserve grain depth.',
};

export const INITIAL_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-01',
    order: 1,
    eyebrow: '01 · Architectural Doors',
    headline: 'Make an entrance.',
    caption: 'A fluted solid teak door swings smoothly on concealed brass hinges into a softly lit living room.',
    ctaLabel: 'Shop doors',
    ctaHref: '/category/doors',
    imageUrl: WELLAND_IMAGES.teakDoor,
    productSlug: 'aranya-fluted-teak-entrance-door',
    sceneType: 'door',
    published: true,
  },
  {
    id: 'slide-02',
    order: 2,
    eyebrow: '02 · Living Room',
    headline: 'Room to unwind.',
    caption: 'A low-profile oatmeal linen sofa paired with smoked walnut nesting tables and a fluted console.',
    ctaLabel: 'Explore living',
    ctaHref: '/room/living',
    imageUrl: WELLAND_IMAGES.livingSofa,
    productSlug: 'cove-three-seat-linen-sofa',
    sceneType: 'living',
    published: true,
  },
  {
    id: 'slide-03',
    order: 3,
    eyebrow: '03 · Bedroom',
    headline: 'A quieter bedroom.',
    caption: 'A smoked walnut hydraulic storage bed with a linen-upholstered headboard in soft morning light.',
    ctaLabel: 'Shop beds',
    ctaHref: '/category/beds',
    imageUrl: WELLAND_IMAGES.bedroomBed,
    productSlug: 'nila-queen-hydraulic-bed',
    sceneType: 'bed',
    published: true,
  },
  {
    id: 'slide-04',
    order: 4,
    eyebrow: '04 · Wardrobes & Cupboards',
    headline: 'Everything in its place.',
    caption: 'Full-height sliding oak and walnut panels glide quietly to reveal warm interior shelving and drawers.',
    ctaLabel: 'Shop cupboards',
    ctaHref: '/category/wardrobes',
    imageUrl: WELLAND_IMAGES.wardrobeSliding,
    productSlug: 'mira-sliding-wardrobe',
    sceneType: 'wardrobe',
    published: true,
  },
  {
    id: 'slide-05',
    order: 5,
    eyebrow: '05 · Dining',
    headline: 'Gather around.',
    caption: 'A handcrafted six-seat solid teak dining table surrounded by woven cane chairs under warm copper light.',
    ctaLabel: 'Shop dining',
    ctaHref: '/category/dining',
    imageUrl: WELLAND_IMAGES.diningGather,
    productSlug: 'gather-six-seat-dining-set',
    sceneType: 'dining',
    published: true,
  },
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-doors', slug: 'doors', code: '01', name: 'Doors', shortLabel: 'Doors', description: 'Solid teak main entrance, fluted, carved, flush, panel, double, sliding, interior and bathroom doors.', order: 1, imageUrl: WELLAND_IMAGES.teakDoor, accentTone: '#774424', subcategories: ['Main Entrance', 'Teak', 'Carved', 'Flush', 'Panel', 'Double', 'Sliding', 'Interior', 'Bathroom'], published: true },
  { id: 'cat-beds', slug: 'beds', code: '02', name: 'Beds', shortLabel: 'Beds', description: 'Single, double, queen, king, hydraulic storage, drawer storage, bunk and sofa beds.', order: 2, imageUrl: WELLAND_IMAGES.bedroomBed, accentTone: '#311508', subcategories: ['Single', 'Double', 'Queen', 'King', 'Hydraulic Storage', 'Drawer Storage', 'Bunk', 'Sofa Beds'], published: true },
  { id: 'cat-wardrobes', slug: 'wardrobes', code: '03', name: 'Wardrobes & Cupboards', shortLabel: 'Wardrobes', description: 'Hinged, sliding, mirrored, modular, steel and wooden almirahs built for Indian homes.', order: 3, imageUrl: WELLAND_IMAGES.wardrobeSliding, accentTone: '#4A2B18', subcategories: ['Hinged', 'Sliding', 'Mirrored', 'Modular', 'Steel', 'Wooden'], published: true },
  { id: 'cat-sofas', slug: 'sofas', code: '04', name: 'Sofas & Recliners', shortLabel: 'Sofas', description: 'Two and three seaters, L-shaped sectionals, recliners and matching ottomans.', order: 4, imageUrl: WELLAND_IMAGES.livingSofa, accentTone: '#6A4E39', subcategories: ['Two Seaters', 'Three Seaters', 'L-Shaped', 'Sectionals', 'Recliners', 'Ottomans'], published: true },
  { id: 'cat-dining', slug: 'dining', code: '05', name: 'Dining', shortLabel: 'Dining', description: '2, 4, 6 and 8 seat dining sets, solid timber tables, woven chairs, benches and crockery units.', order: 5, imageUrl: WELLAND_IMAGES.diningGather, accentTone: '#8C4E27', subcategories: ['2 Seat Sets', '4 Seat Sets', '6 Seat Sets', '8 Seat Sets', 'Tables', 'Chairs', 'Benches', 'Crockery Units'], published: true },
  { id: 'cat-tables', slug: 'tables', code: '06', name: 'Tables', shortLabel: 'Tables', description: 'Coffee, centre, side, console, nesting and space-saving folding tables.', order: 6, imageUrl: WELLAND_IMAGES.livingSofa, accentTone: '#5C3A21', subcategories: ['Coffee', 'Centre', 'Side', 'Console', 'Nesting', 'Folding'], published: true },
  { id: 'cat-chairs', slug: 'chairs', code: '07', name: 'Chairs & Seating', shortLabel: 'Chairs', description: 'Lounge, accent, rocking chairs, stools, benches and balcony swings.', order: 7, imageUrl: WELLAND_IMAGES.diningGather, accentTone: '#6E472B', subcategories: ['Lounge', 'Accent', 'Rocking', 'Stools', 'Benches', 'Swings'], published: true },
  { id: 'cat-media', slug: 'tv-media', code: '08', name: 'TV & Media Units', shortLabel: 'TV Units', description: 'Floor consoles, fluted wall panels and integrated entertainment centres.', order: 8, imageUrl: WELLAND_IMAGES.livingSofa, accentTone: '#3B2314', subcategories: ['Floor Consoles', 'Wall Panels', 'Entertainment Centres'], published: true },
  { id: 'cat-storage', slug: 'storage', code: '09', name: 'Storage', shortLabel: 'Storage', description: 'Shoe racks, sideboards, chests, cabinets, trunks and architectural bookshelves.', order: 9, imageUrl: WELLAND_IMAGES.timberJoinery, accentTone: '#4E311D', subcategories: ['Shoe Racks', 'Sideboards', 'Chests', 'Cabinets', 'Trunks', 'Bookshelves'], published: true },
  { id: 'cat-bedroom-essentials', slug: 'bedroom-essentials', code: '10', name: 'Bedroom Essentials', shortLabel: 'Bedroom', description: 'Mattresses, bedside tables, dressers, mirrors and upholstered headboards.', order: 10, imageUrl: WELLAND_IMAGES.bedroomBed, accentTone: '#523420', subcategories: ['Mattresses', 'Bedside Tables', 'Dressers', 'Mirrors', 'Headboards'], published: true },
  { id: 'cat-office', slug: 'office-study', code: '11', name: 'Office & Study', shortLabel: 'Study', description: 'Writing desks, ergonomic chairs, modular workstations and filing cabinets.', order: 11, imageUrl: WELLAND_IMAGES.timberJoinery, accentTone: '#463326', subcategories: ['Desks', 'Ergonomic Chairs', 'Workstations', 'Filing Cabinets'], published: true },
  { id: 'cat-kitchen', slug: 'kitchen', code: '12', name: 'Kitchen', shortLabel: 'Kitchen', description: 'Modular units, pantry cupboards, serving trolleys, islands and wall cabinets.', order: 12, imageUrl: WELLAND_IMAGES.wardrobeSliding, accentTone: '#5B3A26', subcategories: ['Modular Units', 'Pantry Cupboards', 'Trolleys', 'Islands', 'Wall Cabinets'], published: true },
  { id: 'cat-pooja', slug: 'pooja-units', code: '13', name: 'Pooja Units', shortLabel: 'Pooja Units', description: 'Floor-standing teak mandirs, wall-mounted shrines and enclosed brass-latch cabinets.', order: 13, imageUrl: WELLAND_IMAGES.teakDoor, accentTone: '#8C5229', subcategories: ['Floor-Standing Mandirs', 'Wall-Mounted Units', 'Enclosed Cabinets'], published: true },
  { id: 'cat-kids', slug: 'kids', code: '14', name: "Kids' Furniture", shortLabel: 'Kids', description: 'Growing study sets, solid wood cots, toy storage benches and compact beds.', order: 14, imageUrl: WELLAND_IMAGES.bedroomBed, accentTone: '#7C5D42', subcategories: ['Study Sets', 'Cots', 'Toy Storage', 'Compact Beds'], published: true },
  { id: 'cat-outdoor', slug: 'outdoor', code: '15', name: 'Outdoor & Balcony', shortLabel: 'Outdoor', description: 'Weather-treated patio sets, garden benches, swings and balcony seating.', order: 15, imageUrl: WELLAND_IMAGES.diningGather, accentTone: '#5A4A36', subcategories: ['Patio Sets', 'Garden Benches', 'Swings', 'Weather-Resistant Seating'], published: true },
  { id: 'cat-decor', slug: 'shelves-decor', code: '16', name: 'Shelves & Decor', shortLabel: 'Shelves', description: 'Floating timber ledges, slatted room dividers, display units and wall mirrors.', order: 16, imageUrl: WELLAND_IMAGES.timberJoinery, accentTone: '#634129', subcategories: ['Floating Shelves', 'Room Dividers', 'Display Units', 'Wall Mirrors'], published: true },
  { id: 'cat-commercial', slug: 'commercial', code: '17', name: 'Commercial', shortLabel: 'Commercial', description: 'Reception desks, conference tables, cafe seating and bespoke retail displays.', order: 17, imageUrl: WELLAND_IMAGES.diningGather, accentTone: '#2E1E14', subcategories: ['Reception Desks', 'Conference Tables', 'Cafe Seating', 'Retail Displays'], published: true },
  { id: 'cat-custom', slug: 'custom', code: '18', name: 'Custom Furniture', shortLabel: 'Custom', description: 'Made-to-size doors, fitted wardrobes, modular kitchens and complete room packages by quotation.', order: 18, imageUrl: WELLAND_IMAGES.timberJoinery, accentTone: '#C06B35', subcategories: ['Made-to-Size Doors', 'Fitted Wardrobes', 'Kitchens', 'Room Packages'], isCustomOnly: true, published: true },
];

export const INITIAL_ROOM_SCENES: RoomScene[] = [
  {
    id: 'room-entryway',
    slug: 'entryway',
    name: 'Entryway',
    headline: 'A warm first impression',
    description: 'Deeply fluted teak entrance door framed by a slim walnut console and shoe bench.',
    imageUrl: WELLAND_IMAGES.teakDoor,
    accentColor: '#774424',
    hotspots: [
      { number: 1, productSlug: 'aranya-fluted-teak-entrance-door', xPercent: 72, yPercent: 52, label: 'Aranya fluted teak door' },
      { number: 2, productSlug: 'verandah-slatted-shoe-bench', xPercent: 48, yPercent: 76, label: 'Verandah shoe bench' },
      { number: 3, productSlug: 'sula-walnut-console-table', xPercent: 53, yPercent: 58, label: 'Sula walnut console' },
    ],
  },
  {
    id: 'room-living',
    slug: 'living',
    name: 'Living Room',
    headline: 'Low lines, quiet grain',
    description: 'Natural oatmeal linen seating anchored by nesting walnut tables and a fluted media console.',
    imageUrl: WELLAND_IMAGES.livingSofa,
    accentColor: '#5C3A21',
    hotspots: [
      { number: 1, productSlug: 'cove-three-seat-linen-sofa', xPercent: 47, yPercent: 60, label: 'Cove three-seat linen sofa' },
      { number: 2, productSlug: 'solis-nesting-coffee-tables', xPercent: 69, yPercent: 68, label: 'Solis nesting tables' },
      { number: 3, productSlug: 'kaveri-fluted-media-console', xPercent: 76, yPercent: 49, label: 'Kaveri media console' },
      { number: 4, productSlug: 'maru-cane-lounge-chair', xPercent: 90, yPercent: 70, label: 'Maru lounge chair' },
    ],
  },
  {
    id: 'room-bedroom',
    slug: 'bedroom',
    name: 'Bedroom',
    headline: 'Calm morning geometry',
    description: 'A smoked walnut hydraulic bed flanked by floating bedside storage and soft fluted wall paneling.',
    imageUrl: WELLAND_IMAGES.bedroomBed,
    accentColor: '#311508',
    hotspots: [
      { number: 1, productSlug: 'nila-queen-hydraulic-bed', xPercent: 78, yPercent: 64, label: 'Nila queen hydraulic bed' },
      { number: 2, productSlug: 'drift-floating-bedside-table', xPercent: 50, yPercent: 64, label: 'Drift bedside table' },
      { number: 3, productSlug: 'mira-sliding-wardrobe', xPercent: 25, yPercent: 50, label: 'Mira sliding wardrobe' },
    ],
  },
  {
    id: 'room-dining',
    slug: 'dining',
    name: 'Dining Room',
    headline: 'Built for long dinners',
    description: 'A chamfered six-seat solid teak table with hand-woven cane chairs and a matching crockery sideboard.',
    imageUrl: WELLAND_IMAGES.diningGather,
    accentColor: '#8C4E27',
    hotspots: [
      { number: 1, productSlug: 'gather-six-seat-dining-set', xPercent: 55, yPercent: 66, label: 'Gather six-seat dining set' },
      { number: 2, productSlug: 'toran-cane-dining-chair', xPercent: 32, yPercent: 74, label: 'Toran cane chair' },
      { number: 3, productSlug: 'grain-teak-sideboard', xPercent: 81, yPercent: 48, label: 'Grain teak sideboard' },
    ],
  },
  {
    id: 'room-study',
    slug: 'study',
    name: 'Study',
    headline: 'Order for focused work',
    description: 'Full-height sliding storage paired with warm solid-wood joinery and disciplined desk proportions.',
    imageUrl: WELLAND_IMAGES.wardrobeSliding,
    accentColor: '#4A2B18',
    hotspots: [
      { number: 1, productSlug: 'mira-sliding-wardrobe', xPercent: 68, yPercent: 52, label: 'Mira sliding wardrobe' },
      { number: 2, productSlug: 'draft-teak-writing-desk', xPercent: 45, yPercent: 72, label: 'Draft writing desk' },
      { number: 3, productSlug: 'column-tall-bookshelf', xPercent: 25, yPercent: 54, label: 'Column tall bookshelf' },
    ],
  },
  {
    id: 'room-balcony',
    slug: 'balcony',
    name: 'Balcony',
    headline: 'Seasoned teak outdoors',
    description: 'Oil-treated plantation teak seating designed for monsoon air and late-afternoon light.',
    imageUrl: WELLAND_IMAGES.timberJoinery,
    accentColor: '#5A4A36',
    hotspots: [
      { number: 1, productSlug: 'monsoon-balcony-bistro-set', xPercent: 48, yPercent: 52, label: 'Monsoon bistro set' },
      { number: 2, productSlug: 'teak-slat-garden-bench', xPercent: 62, yPercent: 72, label: 'Teak slat bench' },
    ],
  },
];

export const CUSTOM_PROJECT_EXAMPLES: CustomProjectExample[] = [
  {
    id: 'cp-01',
    title: 'Double-Height Fluted Teak Main Door',
    location: 'Indiranagar, Bengaluru',
    itemType: 'Made-to-size main entrance door',
    dimensions: '1500 × 2700 × 55 mm',
    material: 'Burma-grade seasoned teak & aged brass pull',
    summary: 'Custom pivot-hung double leaf entrance with recessed threshold seal and acoustic core tailored for a shaded villa foyer.',
    imageUrl: WELLAND_IMAGES.teakDoor,
    indicativeBudget: '₹1,10,000 – ₹1,45,000',
  },
  {
    id: 'cp-02',
    title: 'Floor-to-Ceiling Acoustic Wardrobe Wall',
    location: 'Bandra West, Mumbai',
    itemType: 'Fitted sliding wardrobe',
    dimensions: '3200 × 2650 × 620 mm',
    material: 'Smoked walnut veneer, natural oak slats & soft-close tracks',
    summary: 'Four-door concealed track wardrobe incorporating a pull-out saree tray stack, integrated warm sensor strip lighting, and brass finger rails.',
    imageUrl: WELLAND_IMAGES.wardrobeSliding,
    indicativeBudget: '₹1,85,000 – ₹2,40,000',
  },
  {
    id: 'cp-03',
    title: 'Warm Timber Modular Kitchen & Pantry',
    location: 'Jubilee Hills, Hyderabad',
    itemType: 'Custom kitchen & island',
    dimensions: '4100 × 2400 mm L-layout',
    material: 'BWR marine ply, quarter-sawn oak shutters & honed granite',
    summary: 'Handleless horizontal grain kitchen with tall pull-out larder, fluted breakfast counter overhang, and concealed ventilation hood.',
    imageUrl: WELLAND_IMAGES.diningGather,
    indicativeBudget: '₹3,20,000 – ₹4,60,000',
  },
];

interface SeedSpec {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  categorySlug: string;
  subcategory: string;
  roomTags: string[];
  styleTags: string[];
  priceRs: number;
  compareAtRs?: number;
  material: string;
  finish: string;
  colorName: string;
  colorHex: string;
  w: number;
  d: number;
  h: number;
  storageType?: Product['storageType'];
  seatingCount?: number;
  leadTimeDays?: number;
  stock?: number;
  img: string;
  altImgs?: string[];
  has3D?: boolean;
  threeDModelType?: Product['threeDModelType'];
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  featuredRank?: number;
  searchTerms?: string[];
  extraVariants?: { label: string; finish: string; hex: string; deltaRs: number; stock: number; size?: string }[];
}

const DEFAULT_CARE = 'Dust weekly with a soft dry cotton cloth. Wipe spills promptly and avoid harsh chemical sprays. Keep solid wood out of prolonged direct afternoon sun.';
const DEFAULT_WARRANTY = '5-year structural joinery warranty for residential indoor use.';
const DEFAULT_RETURN = '7-day inspection window on standard ready-to-ship SKUs in original packaging.';

function buildProduct(s: SeedSpec): Product {
  const basePaise = Math.round(s.priceRs * 100);
  const compareAtPaise = s.compareAtRs ? Math.round(s.compareAtRs * 100) : undefined;
  const stock = s.stock ?? 8;
  const lead = s.leadTimeDays ?? 14;
  const variants = [
    {
      sku: s.sku,
      label: `${s.finish} (Standard)`,
      finish: s.finish,
      colorHex: s.colorHex,
      sizeLabel: `${s.w} × ${s.d} × ${s.h} cm`,
      pricePaise: basePaise,
      compareAtPaise,
      stock,
      leadTimeDays: lead,
      imageUrl: s.img,
    },
    ...(s.extraVariants ?? []).map((v, idx) => ({
      sku: `${s.sku}-V${idx + 2}`,
      label: v.label,
      finish: v.finish,
      colorHex: v.hex,
      sizeLabel: v.size ?? `${s.w} × ${s.d} × ${s.h} cm`,
      pricePaise: Math.round((s.priceRs + v.deltaRs) * 100),
      compareAtPaise: s.compareAtRs ? Math.round((s.compareAtRs + v.deltaRs) * 100) : undefined,
      stock: v.stock,
      leadTimeDays: v.stock > 0 ? lead : lead + 12,
      imageUrl: s.altImgs?.[idx % (s.altImgs.length || 1)] ?? s.img,
    })),
  ];

  const gallery = [s.img, ...(s.altImgs ?? []), WELLAND_IMAGES.timberJoinery];
  const uniqueImages = Array.from(new Set(gallery));

  return {
    id: s.id,
    slug: s.slug,
    sku: s.sku,
    name: s.name,
    subtitle: s.subtitle,
    description: `${s.subtitle} Crafted in ${s.material.toLowerCase()} with a hand-rubbed ${s.finish.toLowerCase()} finish. Built with kiln-seasoned timber and traditional mortise-and-tenon joinery suited to Indian humidity changes.`,
    categorySlug: s.categorySlug,
    subcategory: s.subcategory,
    roomTags: s.roomTags,
    styleTags: s.styleTags,
    pricePaise: basePaise,
    compareAtPaise,
    primaryMaterial: s.material,
    primaryFinish: s.finish,
    colorName: s.colorName,
    colorHex: s.colorHex,
    dimensions: {
      widthCm: s.w,
      depthCm: s.d,
      heightCm: s.h,
      clearanceNote:
        s.categorySlug === 'doors'
          ? 'Allow full door leaf width inward or outward depending on chosen swing.'
          : s.storageType === 'drawer'
            ? 'Allow 55 cm in front for full drawer extension.'
            : s.storageType === 'sliding'
              ? 'Sliding panels require 0 cm outward door swing.'
              : 'Allow 60 cm walking clearance around the primary side.',
    },
    storageType: s.storageType ?? 'none',
    seatingCount: s.seatingCount,
    has3D: s.has3D ?? false,
    threeDModelType: s.threeDModelType,
    images: uniqueImages,
    variants,
    careInstructions: DEFAULT_CARE,
    warranty: DEFAULT_WARRANTY,
    returnPolicy: DEFAULT_RETURN,
    assemblyIncluded: s.categorySlug !== 'shelves-decor',
    leadTimeDays: lead,
    stock: variants.reduce((sum, v) => sum + v.stock, 0),
    isBestSeller: s.isBestSeller ?? false,
    isNewArrival: s.isNewArrival ?? false,
    featuredRank: s.featuredRank,
    published: true,
    archived: false,
    isSample: true,
    searchTerms: s.searchTerms ?? [],
  };
}

const RAW_PRODUCTS: SeedSpec[] = [
  // ---- 5 HERO SIGNATURE PRODUCTS ----
  {
    id: 'prod-aranya-door', slug: 'aranya-fluted-teak-entrance-door', sku: 'WLD-DR-001',
    name: 'Aranya fluted teak entrance door', subtitle: 'Vertical fluted solid teak main entrance leaf with concealed brass pull recess.',
    categorySlug: 'doors', subcategory: 'Main Entrance', roomTags: ['entryway'], styleTags: ['architectural', 'fluted', 'warm-modern'],
    priceRs: 28900, material: 'Seasoned Indian Teak', finish: 'Warm Matte Teak', colorName: 'Natural Teak', colorHex: '#8A5228',
    w: 91, d: 4.5, h: 213, img: WELLAND_IMAGES.teakDoor, altImgs: [WELLAND_IMAGES.timberJoinery, WELLAND_IMAGES.livingSofa],
    has3D: true, threeDModelType: 'door', isBestSeller: true, featuredRank: 1, stock: 12, leadTimeDays: 18,
    searchTerms: ['main door', 'teak door', 'fluted', 'entrance'],
    extraVariants: [
      { label: 'Smoked Walnut Stain · 91 × 213 cm', finish: 'Smoked Walnut', hex: '#3E2314', deltaRs: 2500, stock: 7 },
      { label: 'Natural Teak · 100 × 213 cm', finish: 'Warm Matte Teak', hex: '#8A5228', deltaRs: 4200, stock: 4, size: '100 × 4.5 × 213 cm' },
      { label: 'Dark Espresso · 91 × 240 cm', finish: 'Dark Espresso', hex: '#1F120A', deltaRs: 5800, stock: 0, size: '91 × 4.5 × 240 cm' },
    ],
  },
  {
    id: 'prod-cove-sofa', slug: 'cove-three-seat-linen-sofa', sku: 'WLD-SF-001',
    name: 'Cove three-seat linen sofa', subtitle: 'Low architectural three-seat sofa wrapped in breathable oatmeal linen on an oak plinth.',
    categorySlug: 'sofas', subcategory: 'Three Seaters', roomTags: ['living'], styleTags: ['minimal', 'warm-modern', 'linen'],
    priceRs: 42500, compareAtRs: 46900, material: 'Solid Oak & Belgian-blend Linen', finish: 'Oatmeal Linen / Natural Oak', colorName: 'Oatmeal', colorHex: '#D8CEBE',
    w: 224, d: 92, h: 78, seatingCount: 3, img: WELLAND_IMAGES.livingSofa, altImgs: [WELLAND_IMAGES.teakDoor, WELLAND_IMAGES.timberJoinery],
    has3D: true, threeDModelType: 'sofa', isBestSeller: true, featuredRank: 2, stock: 6, leadTimeDays: 16,
    searchTerms: ['couch', 'settee', 'living sofa', 'linen'],
    extraVariants: [
      { label: 'Warm Sand Bouclé / Natural Oak', finish: 'Warm Sand', hex: '#C7B8A2', deltaRs: 3500, stock: 4 },
      { label: 'Espresso Weave / Smoked Walnut', finish: 'Espresso Weave', hex: '#433025', deltaRs: 2000, stock: 3 },
    ],
  },
  {
    id: 'prod-nila-bed', slug: 'nila-queen-hydraulic-bed', sku: 'WLD-BD-001',
    name: 'Nila queen hydraulic bed', subtitle: 'Rounded smoked walnut frame with linen-upholstered headboard and gas-lift underbed vault.',
    categorySlug: 'beds', subcategory: 'Hydraulic Storage', roomTags: ['bedroom'], styleTags: ['calm', 'warm-modern'],
    priceRs: 36900, material: 'Smoked Walnut & Oatmeal Linen', finish: 'Smoked Walnut', colorName: 'Walnut', colorHex: '#4E2E19',
    w: 168, d: 214, h: 108, storageType: 'hydraulic', img: WELLAND_IMAGES.bedroomBed, altImgs: [WELLAND_IMAGES.wardrobeSliding, WELLAND_IMAGES.timberJoinery],
    has3D: true, threeDModelType: 'bed', isBestSeller: true, featuredRank: 3, stock: 9, leadTimeDays: 14,
    searchTerms: ['cot', 'queen bed', 'storage bed', 'hydraulic'],
    extraVariants: [
      { label: 'King · Smoked Walnut (183×198 mattress)', finish: 'Smoked Walnut', hex: '#4E2E19', deltaRs: 6500, stock: 5, size: '196 × 214 × 108 cm' },
      { label: 'Queen · Natural Teak', finish: 'Natural Teak', hex: '#8A5228', deltaRs: 3000, stock: 4 },
    ],
  },
  {
    id: 'prod-mira-wardrobe', slug: 'mira-sliding-wardrobe', sku: 'WLD-WD-001',
    name: 'Mira sliding wardrobe', subtitle: 'Two-track floor-to-ceiling sliding almirah in smoked walnut and slatted oak with brass rails.',
    categorySlug: 'wardrobes', subcategory: 'Sliding', roomTags: ['bedroom', 'study'], styleTags: ['architectural', 'fluted'],
    priceRs: 48900, material: 'Engineered Hardwood & Oak Slats', finish: 'Smoked Walnut & Oak', colorName: 'Walnut & Oak', colorHex: '#3A261A',
    w: 180, d: 62, h: 218, storageType: 'sliding', img: WELLAND_IMAGES.wardrobeSliding, altImgs: [WELLAND_IMAGES.bedroomBed, WELLAND_IMAGES.timberJoinery],
    has3D: true, threeDModelType: 'wardrobe', isBestSeller: true, featuredRank: 4, stock: 5, leadTimeDays: 21,
    searchTerms: ['almirah', 'cupboard', 'bureau', 'closet', 'sliding wardrobe'],
    extraVariants: [
      { label: '210 cm Wide · 3-Door Smoked Walnut', finish: 'Smoked Walnut & Oak', hex: '#3A261A', deltaRs: 11000, stock: 3, size: '210 × 62 × 218 cm' },
      { label: '180 cm Wide · Natural Oak & Mirror', finish: 'Natural Oak', hex: '#9D6B3E', deltaRs: 4500, stock: 2 },
    ],
  },
  {
    id: 'prod-gather-dining', slug: 'gather-six-seat-dining-set', sku: 'WLD-DN-001',
    name: 'Gather six-seat dining set', subtitle: 'Chamfered solid teak dining table paired with six woven cane oak chairs.',
    categorySlug: 'dining', subcategory: '6 Seat Sets', roomTags: ['dining'], styleTags: ['warm-modern', 'craft'],
    priceRs: 54900, compareAtRs: 61900, material: 'Solid Teak & Hand-woven Cane', finish: 'Honey Matte Teak', colorName: 'Honey Teak', colorHex: '#9C6233',
    w: 185, d: 92, h: 76, seatingCount: 6, img: WELLAND_IMAGES.diningGather, altImgs: [WELLAND_IMAGES.livingSofa, WELLAND_IMAGES.timberJoinery],
    has3D: true, threeDModelType: 'dining', isBestSeller: true, featuredRank: 5, stock: 4, leadTimeDays: 18,
    searchTerms: ['dining table', '6 seater', 'cane chairs', 'teak dining'],
    extraVariants: [
      { label: '4-Seat Set · 135 × 85 cm', finish: 'Honey Matte Teak', hex: '#9C6233', deltaRs: -12000, stock: 6, size: '135 × 85 × 76 cm' },
      { label: '8-Seat Set · 230 × 100 cm', finish: 'Smoked Teak', hex: '#4E2F1A', deltaRs: 18000, stock: 2, size: '230 × 100 × 76 cm' },
    ],
  },

  // ---- 01 DOORS (extra depth: +6 = 7 total) ----
  { id: 'prod-dr-02', slug: 'kora-carved-teak-door', sku: 'WLD-DR-002', name: 'Kora carved teak main door', subtitle: 'Relief-carved geometric border solid teak entrance door.', categorySlug: 'doors', subcategory: 'Carved', roomTags: ['entryway'], styleTags: ['craft'], priceRs: 38500, material: 'Solid Indian Teak', finish: 'Hand-rubbed Amber', colorName: 'Amber Teak', colorHex: '#7A421D', w: 100, d: 4.5, h: 213, img: WELLAND_IMAGES.teakDoor, isNewArrival: true },
  { id: 'prod-dr-03', slug: 'linea-flush-walnut-door', sku: 'WLD-DR-003', name: 'Linea flush walnut interior door', subtitle: 'Clean flush bedroom door with brass inlay horizontal reveal.', categorySlug: 'doors', subcategory: 'Flush', roomTags: ['bedroom'], styleTags: ['minimal'], priceRs: 14900, material: 'Solid Core Flush & Walnut Veneer', finish: 'Matte Walnut', colorName: 'Walnut', colorHex: '#4B2B18', w: 84, d: 3.5, h: 210, img: WELLAND_IMAGES.timberJoinery },
  { id: 'prod-dr-04', slug: 'verge-panel-teak-door', sku: 'WLD-DR-004', name: 'Verge three-panel teak door', subtitle: 'Classic recessed three-panel room door suited for living halls.', categorySlug: 'doors', subcategory: 'Panel', roomTags: ['entryway', 'living'], styleTags: ['classic'], priceRs: 22400, material: 'Seasoned Teak', finish: 'Natural Oil', colorName: 'Teak', colorHex: '#8C5832', w: 91, d: 4, h: 213, img: WELLAND_IMAGES.teakDoor },
  { id: 'prod-dr-05', slug: 'pair-double-grand-door', sku: 'WLD-DR-005', name: 'Sabha double teak entrance door', subtitle: 'Matched pair of vertical-grain teak double doors for wide foyers.', categorySlug: 'doors', subcategory: 'Double', roomTags: ['entryway'], styleTags: ['architectural'], priceRs: 64900, material: 'Solid Teak', finish: 'Dark Espresso', colorName: 'Espresso', colorHex: '#2C180C', w: 152, d: 5, h: 240, img: WELLAND_IMAGES.teakDoor, leadTimeDays: 24 },
  { id: 'prod-dr-06', slug: 'glide-pocket-sliding-door', sku: 'WLD-DR-006', name: 'Glide slatted sliding partition door', subtitle: 'Top-hung oak sliding door separating dining and kitchen zones.', categorySlug: 'doors', subcategory: 'Sliding', roomTags: ['dining', 'living'], styleTags: ['minimal'], priceRs: 26800, material: 'White Oak & Steel Track', finish: 'Warm Oak', colorName: 'Oak', colorHex: '#9C6C42', w: 105, d: 4, h: 220, img: WELLAND_IMAGES.wardrobeSliding, isNewArrival: true },
  { id: 'prod-dr-07', slug: 'mist-bathroom-wpc-door', sku: 'WLD-DR-007', name: 'Mist moisture-sealed bathroom door', subtitle: 'Waterproof composite core door finished in warm teak laminate.', categorySlug: 'doors', subcategory: 'Bathroom', roomTags: ['bedroom'], styleTags: ['minimal'], priceRs: 11200, material: 'WPC Core & Teak Laminate', finish: 'Satin Teak', colorName: 'Light Teak', colorHex: '#A67247', w: 76, d: 3.2, h: 205, img: WELLAND_IMAGES.timberJoinery },

  // ---- 02 BEDS (extra depth: +5 = 6 total) ----
  { id: 'prod-bd-02', slug: 'kalyx-king-drawer-bed', sku: 'WLD-BD-002', name: 'Kalyx king drawer storage bed', subtitle: 'Low-profile king bed with four full-extension soft-close underbed drawers.', categorySlug: 'beds', subcategory: 'Drawer Storage', roomTags: ['bedroom'], styleTags: ['warm-modern'], priceRs: 46500, material: 'Solid Ash & Walnut Veneer', finish: 'Natural Walnut', colorName: 'Walnut', colorHex: '#59361F', w: 196, d: 212, h: 100, storageType: 'drawer', img: WELLAND_IMAGES.bedroomBed, isBestSeller: true },
  { id: 'prod-bd-03', slug: 'dune-single-platform-bed', sku: 'WLD-BD-003', name: 'Dune single platform bed', subtitle: 'Compact solid oak single bed suited for guest rooms and teens.', categorySlug: 'beds', subcategory: 'Single', roomTags: ['bedroom'], styleTags: ['minimal'], priceRs: 21900, material: 'Solid Oak', finish: 'Natural Matte', colorName: 'Natural Oak', colorHex: '#A97C50', w: 102, d: 204, h: 88, img: WELLAND_IMAGES.bedroomBed },
  { id: 'prod-bd-04', slug: 'bela-double-cane-bed', sku: 'WLD-BD-004', name: 'Bela double woven cane bed', subtitle: 'Double bed featuring an airy rattan cane insert inside a teak headboard.', categorySlug: 'beds', subcategory: 'Double', roomTags: ['bedroom'], styleTags: ['craft'], priceRs: 31800, material: 'Indian Teak & Cane', finish: 'Honey Teak', colorName: 'Honey', colorHex: '#9E6A3A', w: 138, d: 206, h: 104, img: WELLAND_IMAGES.bedroomBed, isNewArrival: true },
  { id: 'prod-bd-05', slug: 'stack-twin-bunk-bed', sku: 'WLD-BD-005', name: 'Stack solid wood bunk bed', subtitle: 'Mortised safety-rail bunk bed convertible into two standalone single cots.', categorySlug: 'beds', subcategory: 'Bunk', roomTags: ['bedroom'], styleTags: ['compact'], priceRs: 39400, material: 'Solid Rubberwood', finish: 'Warm Oak', colorName: 'Warm Oak', colorHex: '#8E6239', w: 104, d: 208, h: 168, img: WELLAND_IMAGES.timberJoinery },
  { id: 'prod-bd-06', slug: 'fold-linen-sofa-bed', sku: 'WLD-BD-006', name: 'Turn linen pull-out sofa bed', subtitle: 'Compact two-seat study sofa unfolding into a flat guest double mattress.', categorySlug: 'beds', subcategory: 'Sofa Beds', roomTags: ['study', 'living'], styleTags: ['compact'], priceRs: 34200, material: 'Hardwood Frame & Linen', finish: 'Taupe Linen', colorName: 'Taupe', colorHex: '#9E9082', w: 164, d: 92, h: 82, seatingCount: 2, img: WELLAND_IMAGES.livingSofa },

  // ---- 03 WARDROBES (extra depth: +5 = 6 total) ----
  { id: 'prod-wd-02', slug: 'monolith-hinged-wardrobe', sku: 'WLD-WD-002', name: 'Monolith three-door hinged wardrobe', subtitle: 'Tall hinged wooden almirah with full-length brass bar handles and two locker drawers.', categorySlug: 'wardrobes', subcategory: 'Hinged', roomTags: ['bedroom'], styleTags: ['architectural'], priceRs: 42900, material: 'BWR Ply & Teak Veneer', finish: 'Warm Teak', colorName: 'Teak', colorHex: '#7B4A27', w: 135, d: 58, h: 215, storageType: 'hinged', img: WELLAND_IMAGES.wardrobeSliding, isBestSeller: true, searchTerms: ['almirah', 'cupboard', 'bureau'] },
  { id: 'prod-wd-03', slug: 'prism-mirrored-sliding-almirah', sku: 'WLD-WD-003', name: 'Prism mirrored sliding almirah', subtitle: 'Space-saving two-door wardrobe with smoked bronze dressing mirror panel.', categorySlug: 'wardrobes', subcategory: 'Mirrored', roomTags: ['bedroom'], styleTags: ['modern'], priceRs: 52500, material: 'Engineered Wood & Bronze Mirror', finish: 'Espresso & Mirror', colorName: 'Espresso', colorHex: '#2B1A10', w: 185, d: 60, h: 220, storageType: 'sliding', img: WELLAND_IMAGES.wardrobeSliding, searchTerms: ['almirah', 'mirror cupboard'] },
  { id: 'prod-wd-04', slug: 'grid-modular-wardrobe-system', sku: 'WLD-WD-004', name: 'Grid four-door modular cupboard', subtitle: 'Configurable wardrobe shell with adjustable saree racks and upper loft option.', categorySlug: 'wardrobes', subcategory: 'Modular', roomTags: ['bedroom'], styleTags: ['modular'], priceRs: 61900, material: 'HDHMR Core & Oak Laminate', finish: 'Natural Oak', colorName: 'Oak', colorHex: '#9C724A', w: 220, d: 62, h: 235, storageType: 'hinged', img: WELLAND_IMAGES.wardrobeSliding, searchTerms: ['modular wardrobe', 'cupboard', 'almirah'] },
  { id: 'prod-wd-05', slug: 'fort-powder-steel-almirah', sku: 'WLD-WD-005', name: 'Fort matte steel home almirah', subtitle: 'Heavy-gauge powder-coated steel cupboard with solid teak knob accents.', categorySlug: 'wardrobes', subcategory: 'Steel', roomTags: ['bedroom', 'study'], styleTags: ['industrial'], priceRs: 24900, material: 'Powder-Coated Steel & Teak', finish: 'Charcoal Espresso', colorName: 'Charcoal', colorHex: '#2F2A26', w: 92, d: 51, h: 198, storageType: 'hinged', img: WELLAND_IMAGES.wardrobeSliding, searchTerms: ['steel almirah', 'godrej style', 'cupboard'] },
  { id: 'prod-wd-06', slug: 'teak-two-door-bureau', sku: 'WLD-WD-006', name: 'Vara solid teak two-door bureau', subtitle: 'Compact free-standing wooden cupboard ideal for guest bedrooms.', categorySlug: 'wardrobes', subcategory: 'Wooden', roomTags: ['bedroom'], styleTags: ['classic'], priceRs: 36800, material: 'Seasoned Indian Teak', finish: 'Matte Oil', colorName: 'Teak', colorHex: '#84502B', w: 105, d: 56, h: 195, storageType: 'hinged', img: WELLAND_IMAGES.wardrobeSliding, searchTerms: ['bureau', 'wooden cupboard', 'almirah'] },

  // ---- 04 SOFAS (+3 = 4 total) ----
  { id: 'prod-sf-02', slug: 'plinth-two-seat-loveseat', sku: 'WLD-SF-002', name: 'Plinth two-seat linen sofa', subtitle: 'Crisp two-seater proportions suited to compact city apartments.', categorySlug: 'sofas', subcategory: 'Two Seaters', roomTags: ['living', 'study'], styleTags: ['minimal'], priceRs: 31500, material: 'Oak & Linen Blend', finish: 'Warm Stone', colorName: 'Stone', colorHex: '#B8ADA0', w: 162, d: 88, h: 78, seatingCount: 2, img: WELLAND_IMAGES.livingSofa },
  { id: 'prod-sf-03', slug: 'corner-l-shape-sectional', sku: 'WLD-SF-003', name: 'Terrace L-shaped modular sofa', subtitle: 'Generous corner sectional with reversible chaise side and deep feather-wrap cushions.', categorySlug: 'sofas', subcategory: 'L-Shaped', roomTags: ['living'], styleTags: ['warm-modern'], priceRs: 68900, material: 'Pine Frame, Oak Legs & Cotton-Linen', finish: 'Oatmeal', colorName: 'Oatmeal', colorHex: '#D6CCBC', w: 280, d: 165, h: 79, seatingCount: 5, img: WELLAND_IMAGES.livingSofa, isNewArrival: true },
  { id: 'prod-sf-04', slug: 'drift-leather-recliner', sku: 'WLD-SF-004', name: 'Drift walnut-base recliner', subtitle: 'Manual push-back reading recliner in cognac full-grain upholstery.', categorySlug: 'sofas', subcategory: 'Recliners', roomTags: ['living'], styleTags: ['craft'], priceRs: 38900, material: 'Solid Walnut & Leatherette', finish: 'Cognac Copper', colorName: 'Cognac', colorHex: '#9C5229', w: 84, d: 92, h: 102, seatingCount: 1, img: WELLAND_IMAGES.livingSofa },

  // ---- 05 DINING (+3 = 4 total) ----
  { id: 'prod-dn-02', slug: 'nook-four-seat-dining', sku: 'WLD-DN-002', name: 'Nook four-seat teak dining set', subtitle: 'Square-rounded solid wood dining table with four tapered chairs.', categorySlug: 'dining', subcategory: '4 Seat Sets', roomTags: ['dining'], styleTags: ['compact'], priceRs: 36900, material: 'Solid Teak', finish: 'Warm Matte', colorName: 'Teak', colorHex: '#8C5932', w: 120, d: 90, h: 76, seatingCount: 4, img: WELLAND_IMAGES.diningGather },
  { id: 'prod-dn-03', slug: 'long-eight-seat-table', sku: 'WLD-DN-003', name: 'Banquet eight-seat dining table', subtitle: 'Monumental solid teak slab table with bevelled underside and trestle legs.', categorySlug: 'dining', subcategory: '8 Seat Sets', roomTags: ['dining'], styleTags: ['architectural'], priceRs: 64500, material: 'Seasoned Teak', finish: 'Smoked Teak', colorName: 'Smoked Teak', colorHex: '#4F301A', w: 240, d: 102, h: 76, seatingCount: 8, img: WELLAND_IMAGES.diningGather },
  { id: 'prod-dn-04', slug: 'toran-cane-dining-chair', sku: 'WLD-DN-004', name: 'Toran woven cane dining chair', subtitle: 'Hand-caned oak dining chair with curved lumbar backrest (set of 2).', categorySlug: 'dining', subcategory: 'Chairs', roomTags: ['dining'], styleTags: ['craft'], priceRs: 16800, material: 'Solid Oak & Natural Cane', finish: 'Honey Oak', colorName: 'Honey Oak', colorHex: '#A87444', w: 54, d: 52, h: 79, seatingCount: 2, img: WELLAND_IMAGES.diningGather },

  // ---- 06 TABLES (3 total) ----
  { id: 'prod-tb-01', slug: 'solis-nesting-coffee-tables', sku: 'WLD-TB-001', name: 'Solis round nesting coffee tables', subtitle: 'Pair of turned smoked walnut coffee tables that tuck cleanly underneath.', categorySlug: 'tables', subcategory: 'Nesting', roomTags: ['living'], styleTags: ['warm-modern'], priceRs: 18900, material: 'Solid Walnut', finish: 'Smoked Walnut', colorName: 'Walnut', colorHex: '#4A2B18', w: 90, d: 90, h: 42, img: WELLAND_IMAGES.livingSofa, isBestSeller: true },
  { id: 'prod-tb-02', slug: 'sula-walnut-console-table', sku: 'WLD-TB-002', name: 'Sula slim walnut console table', subtitle: 'Narrow foyer table designed to frame entry doors without blocking passage.', categorySlug: 'tables', subcategory: 'Console', roomTags: ['entryway', 'living'], styleTags: ['minimal'], priceRs: 15900, material: 'Walnut Veneer & Solid Legs', finish: 'Warm Walnut', colorName: 'Walnut', colorHex: '#593722', w: 120, d: 34, h: 80, img: WELLAND_IMAGES.teakDoor },
  { id: 'prod-tb-03', slug: 'fold-wall-drop-table', sku: 'WLD-TB-003', name: 'Pillar folding side table', subtitle: 'Compact brass-hinged oak table that folds flat when guests leave.', categorySlug: 'tables', subcategory: 'Folding', roomTags: ['living', 'balcony'], styleTags: ['compact'], priceRs: 7400, material: 'Solid Oak & Brass', finish: 'Natural Oil', colorName: 'Oak', colorHex: '#9C7044', w: 50, d: 45, h: 55, img: WELLAND_IMAGES.timberJoinery },

  // ---- 07 CHAIRS (3 total) ----
  { id: 'prod-ch-01', slug: 'maru-cane-lounge-chair', sku: 'WLD-CH-001', name: 'Maru low lounge chair', subtitle: 'Reclined espresso teak lounge chair with wide sculptural armrests.', categorySlug: 'chairs', subcategory: 'Lounge', roomTags: ['living'], styleTags: ['craft'], priceRs: 19800, material: 'Teak & Charcoal Cotton', finish: 'Dark Teak', colorName: 'Dark Teak', colorHex: '#3C2618', w: 68, d: 76, h: 74, seatingCount: 1, img: WELLAND_IMAGES.livingSofa, isNewArrival: true },
  { id: 'prod-ch-02', slug: 'arc-accent-rocker', sku: 'WLD-CH-002', name: 'Arc timber rocking chair', subtitle: 'Steam-bent oak runner rocking chair balanced for evening reading.', categorySlug: 'chairs', subcategory: 'Rocking', roomTags: ['living', 'bedroom'], styleTags: ['classic'], priceRs: 22900, material: 'Solid Oak', finish: 'Warm Oak', colorName: 'Oak', colorHex: '#8E6239', w: 64, d: 88, h: 86, seatingCount: 1, img: WELLAND_IMAGES.timberJoinery },
  { id: 'prod-ch-03', slug: 'bench-entry-slatted', sku: 'WLD-CH-003', name: 'Plank oak gallery bench', subtitle: 'Versatile solid timber bench for dining sides or hallway landings.', categorySlug: 'chairs', subcategory: 'Benches', roomTags: ['dining', 'entryway'], styleTags: ['minimal'], priceRs: 12600, material: 'Solid Oak', finish: 'Matte Oil', colorName: 'Oak', colorHex: '#9A6D43', w: 140, d: 38, h: 45, seatingCount: 3, img: WELLAND_IMAGES.diningGather },

  // ---- 08 TV & MEDIA (2 total) ----
  { id: 'prod-md-01', slug: 'kaveri-fluted-media-console', sku: 'WLD-MD-001', name: 'Kaveri fluted TV media console', subtitle: 'Low ribbed teak entertainment cabinet with concealed cable ports.', categorySlug: 'tv-media', subcategory: 'Floor Consoles', roomTags: ['living'], styleTags: ['fluted'], priceRs: 29400, material: 'Teak Veneer & Solid Base', finish: 'Honey Teak', colorName: 'Honey Teak', colorHex: '#8F562C', w: 180, d: 42, h: 52, storageType: 'sliding', img: WELLAND_IMAGES.livingSofa, isBestSeller: true },
  { id: 'prod-md-02', slug: 'panel-wall-media-frame', sku: 'WLD-MD-002', name: 'Atrium slatted wall TV panel', subtitle: 'Vertical walnut acoustic backdrop panel with floating shelf drawer.', categorySlug: 'tv-media', subcategory: 'Wall Panels', roomTags: ['living'], styleTags: ['architectural'], priceRs: 41200, material: 'Walnut Veneer & MDF Core', finish: 'Smoked Walnut', colorName: 'Walnut', colorHex: '#3B2314', w: 210, d: 35, h: 165, storageType: 'drawer', img: WELLAND_IMAGES.livingSofa },

  // ---- 09 STORAGE (4 total) ----
  { id: 'prod-st-01', slug: 'grain-teak-sideboard', sku: 'WLD-ST-001', name: 'Grain teak dining sideboard', subtitle: 'Four-door crockery cabinet with adjustable linen and tableware shelves.', categorySlug: 'storage', subcategory: 'Sideboards', roomTags: ['dining'], styleTags: ['warm-modern'], priceRs: 33800, material: 'Teak & Engineered Core', finish: 'Warm Teak', colorName: 'Teak', colorHex: '#80512D', w: 160, d: 44, h: 82, storageType: 'hinged', img: WELLAND_IMAGES.diningGather },
  { id: 'prod-st-02', slug: 'verandah-slatted-shoe-bench', sku: 'WLD-ST-002', name: 'Verandah slatted shoe rack bench', subtitle: 'Ventilated entry shoe cabinet with solid oak seat cushion ledge.', categorySlug: 'storage', subcategory: 'Shoe Racks', roomTags: ['entryway'], styleTags: ['compact'], priceRs: 14400, material: 'Solid Teak & Linen', finish: 'Natural Teak', colorName: 'Teak', colorHex: '#8D5B34', w: 105, d: 36, h: 50, storageType: 'hinged', img: WELLAND_IMAGES.teakDoor, isNewArrival: true },
  { id: 'prod-st-03', slug: 'column-tall-bookshelf', sku: 'WLD-ST-003', name: 'Column architectural bookshelf', subtitle: 'Five-tier open walnut shelving unit with lower closed cabinet.', categorySlug: 'storage', subcategory: 'Bookshelves', roomTags: ['study', 'living'], styleTags: ['minimal'], priceRs: 26500, material: 'Smoked Walnut', finish: 'Matte Walnut', colorName: 'Walnut', colorHex: '#4A2E1B', w: 90, d: 34, h: 192, storageType: 'shelved', img: WELLAND_IMAGES.wardrobeSliding },
  { id: 'prod-st-04', slug: 'chest-cedar-trunk', sku: 'WLD-ST-004', name: 'Atelier slatted blanket trunk', subtitle: 'Soft-close top-opening chest for winter quilts and household linen.', categorySlug: 'storage', subcategory: 'Trunks', roomTags: ['bedroom'], styleTags: ['craft'], priceRs: 17900, material: 'Solid Oak & Brass Stays', finish: 'Warm Oak', colorName: 'Oak', colorHex: '#8F643B', w: 112, d: 45, h: 48, storageType: 'shelved', img: WELLAND_IMAGES.timberJoinery },

  // ---- 10 BEDROOM ESSENTIALS (3 total) ----
  { id: 'prod-be-01', slug: 'drift-floating-bedside-table', sku: 'WLD-BE-001', name: 'Drift floating bedside table', subtitle: 'Wall-hung smoked walnut nightstand with soft-close dovetail drawer.', categorySlug: 'bedroom-essentials', subcategory: 'Bedside Tables', roomTags: ['bedroom'], styleTags: ['minimal'], priceRs: 8900, material: 'Solid Walnut', finish: 'Smoked Walnut', colorName: 'Walnut', colorHex: '#4E301B', w: 48, d: 38, h: 24, storageType: 'drawer', img: WELLAND_IMAGES.bedroomBed, isBestSeller: true },
  { id: 'prod-be-02', slug: 'still-dresser-mirror', sku: 'WLD-BE-002', name: 'Still six-drawer oak dresser', subtitle: 'Low bedroom chest of drawers paired with removable rounded mirror.', categorySlug: 'bedroom-essentials', subcategory: 'Dressers', roomTags: ['bedroom'], styleTags: ['warm-modern'], priceRs: 28900, material: 'Solid Oak & Glass', finish: 'Natural Oak', colorName: 'Oak', colorHex: '#9C7148', w: 120, d: 46, h: 78, storageType: 'drawer', img: WELLAND_IMAGES.bedroomBed },
  { id: 'prod-be-03', slug: 'cloud-orthopaedic-mattress', sku: 'WLD-BE-003', name: 'Rest medium-firm queen mattress', subtitle: 'Natural latex top layer over supportive pocket springs (78 × 60 in).', categorySlug: 'bedroom-essentials', subcategory: 'Mattresses', roomTags: ['bedroom'], styleTags: ['calm'], priceRs: 21500, material: 'Natural Latex & Cotton Ticking', finish: 'Ivory Cotton', colorName: 'Ivory', colorHex: '#EDE8DF', w: 152, d: 198, h: 20, img: WELLAND_IMAGES.bedroomBed },

  // ---- 11 OFFICE & STUDY (2 total) ----
  { id: 'prod-of-01', slug: 'draft-teak-writing-desk', sku: 'WLD-OF-001', name: 'Draft solid teak writing desk', subtitle: 'Generous home-office desk with dual concealed cable troughs and brass pulls.', categorySlug: 'office-study', subcategory: 'Desks', roomTags: ['study'], styleTags: ['minimal'], priceRs: 24500, material: 'Solid Indian Teak', finish: 'Warm Matte', colorName: 'Teak', colorHex: '#84502A', w: 140, d: 68, h: 75, storageType: 'drawer', img: WELLAND_IMAGES.timberJoinery, isNewArrival: true },
  { id: 'prod-of-02', slug: 'stride-ergonomic-chair', sku: 'WLD-OF-002', name: 'Stride woven study chair', subtitle: 'Height-adjustable ergonomic office chair with walnut backrest shell.', categorySlug: 'office-study', subcategory: 'Ergonomic Chairs', roomTags: ['study'], styleTags: ['warm-modern'], priceRs: 16900, material: 'Walnut Veneer & Mesh', finish: 'Espresso & Walnut', colorName: 'Espresso', colorHex: '#332219', w: 62, d: 60, h: 98, seatingCount: 1, img: WELLAND_IMAGES.wardrobeSliding },

  // ---- 12 KITCHEN (2 total) ----
  { id: 'prod-kt-01', slug: 'larder-pantry-cupboard', sku: 'WLD-KT-001', name: 'Larder tall pantry cupboard', subtitle: 'Deep kitchen dry-goods cupboard with door-mounted spice shelves.', categorySlug: 'kitchen', subcategory: 'Pantry Cupboards', roomTags: ['dining'], styleTags: ['modular'], priceRs: 39800, material: 'BWR Marine Ply & Oak', finish: 'Natural Oak', colorName: 'Oak', colorHex: '#94673D', w: 90, d: 52, h: 205, storageType: 'hinged', img: WELLAND_IMAGES.wardrobeSliding },
  { id: 'prod-kt-02', slug: 'serve-butcher-trolley', sku: 'WLD-KT-002', name: 'Host rolling kitchen island trolley', subtitle: 'Locking-caster prep cart with slatted lower rack and towel bar.', categorySlug: 'kitchen', subcategory: 'Trolleys', roomTags: ['dining'], styleTags: ['craft'], priceRs: 18400, material: 'Solid Teak & Brass', finish: 'Food-safe Oil', colorName: 'Teak', colorHex: '#8C562C', w: 95, d: 50, h: 88, storageType: 'drawer', img: WELLAND_IMAGES.diningGather },

  // ---- 13 POOJA UNITS (2 total) ----
  { id: 'prod-pj-01', slug: 'sanctum-floor-mandir', sku: 'WLD-PJ-001', name: 'Sanctum fluted teak mandir', subtitle: 'Floor-standing pooja unit with brass bell rail and incense drawer.', categorySlug: 'pooja-units', subcategory: 'Floor-Standing Mandirs', roomTags: ['living', 'entryway'], styleTags: ['craft'], priceRs: 27900, material: 'Solid Indian Teak', finish: 'Warm Amber', colorName: 'Teak', colorHex: '#874D24', w: 76, d: 44, h: 152, storageType: 'drawer', img: WELLAND_IMAGES.teakDoor, searchTerms: ['mandir', 'temple', 'pooja'] },
  { id: 'prod-pj-02', slug: 'aarti-wall-shrine', sku: 'WLD-PJ-002', name: 'Aarti wall-mounted pooja unit', subtitle: 'Compact floating teak shrine with warm recessed back ledge.', categorySlug: 'pooja-units', subcategory: 'Wall-Mounted Units', roomTags: ['living'], styleTags: ['minimal'], priceRs: 13800, material: 'Solid Teak', finish: 'Natural Oil', colorName: 'Teak', colorHex: '#8E5A31', w: 60, d: 30, h: 72, storageType: 'drawer', img: WELLAND_IMAGES.timberJoinery, searchTerms: ['mandir', 'wall shrine'] },

  // ---- 14 KIDS (2 total) ----
  { id: 'prod-kd-01', slug: 'sprout-study-desk-set', sku: 'WLD-KD-001', name: 'Sprout adjustable study desk & chair', subtitle: 'Rounded-corner solid wood study pair designed for ages 5 to 12.', categorySlug: 'kids', subcategory: 'Study Sets', roomTags: ['bedroom'], styleTags: ['minimal'], priceRs: 14900, material: 'Solid Rubberwood', finish: 'Clear Matte', colorName: 'Honey', colorHex: '#B6895B', w: 90, d: 54, h: 68, img: WELLAND_IMAGES.timberJoinery },
  { id: 'prod-kd-02', slug: 'nest-toy-storage-bench', sku: 'WLD-KD-002', name: 'Nest soft-close toy storage bench', subtitle: 'Finger-safe pneumatic lid storage bench doubling as reading seat.', categorySlug: 'kids', subcategory: 'Toy Storage', roomTags: ['bedroom'], styleTags: ['compact'], priceRs: 10800, material: 'Birch Ply & Oak', finish: 'Natural Oak', colorName: 'Oak', colorHex: '#B0855B', w: 96, d: 40, h: 46, storageType: 'shelved', img: WELLAND_IMAGES.bedroomBed },

  // ---- 15 OUTDOOR & BALCONY (2 total) ----
  { id: 'prod-od-01', slug: 'monsoon-balcony-bistro-set', sku: 'WLD-OD-001', name: 'Monsoon balcony bistro set', subtitle: 'Two folding slat chairs and round side table in oil-sealed teak.', categorySlug: 'outdoor', subcategory: 'Patio Sets', roomTags: ['balcony'], styleTags: ['compact'], priceRs: 19400, material: 'Seasoned Exterior Teak', finish: 'Exterior Oil', colorName: 'Teak', colorHex: '#7A4F2B', w: 70, d: 70, h: 74, seatingCount: 2, img: WELLAND_IMAGES.diningGather },
  { id: 'prod-od-02', slug: 'teak-slat-garden-bench', sku: 'WLD-OD-002', name: 'Verge outdoor teak garden bench', subtitle: 'Weather-resistant slatted balcony bench with drainage spacing.', categorySlug: 'outdoor', subcategory: 'Garden Benches', roomTags: ['balcony'], styleTags: ['architectural'], priceRs: 16200, material: 'Exterior Grade Teak', finish: 'Natural Teak', colorName: 'Teak', colorHex: '#845834', w: 135, d: 58, h: 82, seatingCount: 3, img: WELLAND_IMAGES.timberJoinery },

  // ---- 16 SHELVES & DECOR (2 total) ----
  { id: 'prod-sh-01', slug: 'ledge-floating-wall-shelf', sku: 'WLD-SH-001', name: 'Ledge solid walnut floating shelf', subtitle: 'Invisible steel bracket picture and book ledge (set of 2).', categorySlug: 'shelves-decor', subcategory: 'Floating Shelves', roomTags: ['living', 'study'], styleTags: ['minimal'], priceRs: 6800, material: 'Solid Walnut', finish: 'Matte Oil', colorName: 'Walnut', colorHex: '#4E311D', w: 100, d: 18, h: 6, img: WELLAND_IMAGES.timberJoinery },
  { id: 'prod-sh-02', slug: 'screen-slatted-room-divider', sku: 'WLD-SH-002', name: 'Screen freestanding timber divider', subtitle: 'Four-panel hinged slatted screen for open-plan foyers and studios.', categorySlug: 'shelves-decor', subcategory: 'Room Dividers', roomTags: ['living', 'entryway'], styleTags: ['fluted'], priceRs: 24200, material: 'Solid Ash & Brass Hinges', finish: 'Smoked Walnut', colorName: 'Walnut', colorHex: '#3D2516', w: 180, d: 4, h: 188, img: WELLAND_IMAGES.teakDoor },

  // ---- 17 COMMERCIAL (2 total) ----
  { id: 'prod-cm-01', slug: 'atelier-conference-table', sku: 'WLD-CM-001', name: 'Atelier ten-seat conference table', subtitle: 'Cable-managed walnut boardroom table engineered for architectural studios.', categorySlug: 'commercial', subcategory: 'Conference Tables', roomTags: ['study'], styleTags: ['architectural'], priceRs: 89000, material: 'Walnut Veneer & Steel Frame', finish: 'Smoked Walnut', colorName: 'Walnut', colorHex: '#3B2314', w: 300, d: 120, h: 76, seatingCount: 10, img: WELLAND_IMAGES.diningGather, leadTimeDays: 25 },
  { id: 'prod-cm-02', slug: 'front-reception-desk', sku: 'WLD-CM-002', name: 'Front fluted reception desk', subtitle: 'Commercial welcome desk wrapped in vertical oak staves with brass kickplate.', categorySlug: 'commercial', subcategory: 'Reception Desks', roomTags: ['entryway'], styleTags: ['fluted'], priceRs: 72500, material: 'Oak Staves & Brass', finish: 'Warm Oak', colorName: 'Oak', colorHex: '#8E623A', w: 200, d: 75, h: 108, img: WELLAND_IMAGES.teakDoor, leadTimeDays: 24 },

  // ---- EXTRA DEPTH PRODUCTS TO REACH 62 DISTINCT SKUs ----
  { id: 'prod-ex-01', slug: 'haven-single-hydraulic-bed', sku: 'WLD-BD-007', name: 'Haven single hydraulic bed', subtitle: 'Space-saving single bed with full lift-up bedding compartment.', categorySlug: 'beds', subcategory: 'Hydraulic Storage', roomTags: ['bedroom'], styleTags: ['compact'], priceRs: 26400, material: 'Walnut Veneer', finish: 'Smoked Walnut', colorName: 'Walnut', colorHex: '#4E2E19', w: 105, d: 206, h: 98, storageType: 'hydraulic', img: WELLAND_IMAGES.bedroomBed },
  { id: 'prod-ex-02', slug: 'ridge-double-panel-door', sku: 'WLD-DR-008', name: 'Ridge matte espresso panel door', subtitle: 'Deeply chamfered acoustic bedroom door with black mortise lock prep.', categorySlug: 'doors', subcategory: 'Interior', roomTags: ['bedroom'], styleTags: ['architectural'], priceRs: 18900, material: 'Solid Teak Frame & Core', finish: 'Espresso', colorName: 'Espresso', colorHex: '#25150C', w: 86, d: 3.8, h: 210, img: WELLAND_IMAGES.teakDoor },
  { id: 'prod-ex-03', slug: 'vault-four-door-sliding-wardrobe', sku: 'WLD-WD-007', name: 'Vault grand four-door sliding wardrobe', subtitle: 'Expansive master-suite wardrobe with dual internal trouser pull-outs.', categorySlug: 'wardrobes', subcategory: 'Sliding', roomTags: ['bedroom'], styleTags: ['architectural'], priceRs: 78500, material: 'Oak & Smoked Glass', finish: 'Espresso & Oak', colorName: 'Espresso', colorHex: '#2A1910', w: 260, d: 64, h: 230, storageType: 'sliding', img: WELLAND_IMAGES.wardrobeSliding, searchTerms: ['almirah', 'cupboard', 'master wardrobe'] },
  { id: 'prod-ex-04', slug: 'low-ottoman-pouf', sku: 'WLD-SF-005', name: 'Cove matching linen ottoman', subtitle: 'Tailored footrest ottoman matching the Cove sofa plinth and upholstery.', categorySlug: 'sofas', subcategory: 'Ottomans', roomTags: ['living'], styleTags: ['minimal'], priceRs: 11900, material: 'Solid Oak & Linen', finish: 'Oatmeal', colorName: 'Oatmeal', colorHex: '#D8CEBE', w: 72, d: 60, h: 42, img: WELLAND_IMAGES.livingSofa },
  { id: 'prod-ex-05', slug: 'oval-two-seat-bistro-table', sku: 'WLD-DN-005', name: 'Quiet two-seat breakfast set', subtitle: 'Compact walnut dining pair shaped for studio kitchens.', categorySlug: 'dining', subcategory: '2 Seat Sets', roomTags: ['dining'], styleTags: ['compact'], priceRs: 22900, material: 'Solid Walnut', finish: 'Matte Walnut', colorName: 'Walnut', colorHex: '#50321E', w: 90, d: 75, h: 75, seatingCount: 2, img: WELLAND_IMAGES.diningGather },
  { id: 'prod-ex-06', slug: 'taper-side-table', sku: 'WLD-TB-004', name: 'Taper solid oak side table', subtitle: 'Turned sofa-arm companion table with recessed tray rim.', categorySlug: 'tables', subcategory: 'Side', roomTags: ['living'], styleTags: ['minimal'], priceRs: 8600, material: 'Solid Oak', finish: 'Natural Oak', colorName: 'Oak', colorHex: '#9C7046', w: 42, d: 42, h: 52, img: WELLAND_IMAGES.livingSofa },
  { id: 'prod-ex-07', slug: 'stool-bar-cane', sku: 'WLD-CH-004', name: 'Slat kitchen counter stool', subtitle: 'Footrest-braced solid oak stool sized for 90 cm breakfast islands.', categorySlug: 'chairs', subcategory: 'Stools', roomTags: ['dining'], styleTags: ['craft'], priceRs: 9400, material: 'Solid Oak & Brass', finish: 'Warm Oak', colorName: 'Oak', colorHex: '#92673E', w: 40, d: 40, h: 66, seatingCount: 1, img: WELLAND_IMAGES.diningGather },
  { id: 'prod-ex-08', slug: 'linen-arched-headboard', sku: 'WLD-BE-004', name: 'Soft arched upholstered headboard', subtitle: 'Standalone wall-mounted oatmeal linen headboard for existing frames.', categorySlug: 'bedroom-essentials', subcategory: 'Headboards', roomTags: ['bedroom'], styleTags: ['calm'], priceRs: 13400, material: 'Walnut Trim & Linen', finish: 'Oatmeal', colorName: 'Oatmeal', colorHex: '#D8CFC2', w: 162, d: 8, h: 118, img: WELLAND_IMAGES.bedroomBed },
  { id: 'prod-ex-09', slug: 'arch-wall-mirror', sku: 'WLD-SH-003', name: 'Portal full-length teak mirror', subtitle: 'Leaning bedroom mirror encased in a slim rounded teak frame.', categorySlug: 'shelves-decor', subcategory: 'Wall Mirrors', roomTags: ['bedroom', 'entryway'], styleTags: ['minimal'], priceRs: 12900, material: 'Teak & Silvered Glass', finish: 'Natural Teak', colorName: 'Teak', colorHex: '#885732', w: 60, d: 4, h: 175, img: WELLAND_IMAGES.bedroomBed },
  { id: 'prod-ex-10', slug: 'file-two-drawer-cabinet', sku: 'WLD-OF-003', name: 'Ledger oak filing pedestal', subtitle: 'Under-desk locking cabinet sized for foolscap and A4 hanging folders.', categorySlug: 'office-study', subcategory: 'Filing Cabinets', roomTags: ['study'], styleTags: ['minimal'], priceRs: 13200, material: 'Oak Veneer & Steel', finish: 'Warm Oak', colorName: 'Oak', colorHex: '#93673F', w: 42, d: 52, h: 60, storageType: 'drawer', img: WELLAND_IMAGES.timberJoinery },
  { id: 'prod-ex-11', slug: 'teak-crockery-unit', sku: 'WLD-DN-006', name: 'Pantry glazed crockery cabinet', subtitle: 'Tall dining display cupboard with fluted glass doors and solid oak shelves.', categorySlug: 'dining', subcategory: 'Crockery Units', roomTags: ['dining'], styleTags: ['craft'], priceRs: 41900, material: 'Teak & Fluted Glass', finish: 'Honey Teak', colorName: 'Teak', colorHex: '#8A562E', w: 105, d: 42, h: 185, storageType: 'hinged', img: WELLAND_IMAGES.diningGather },
  { id: 'prod-ex-12', slug: 'oval-centre-table', sku: 'WLD-TB-005', name: 'Pebble walnut centre table', subtitle: 'Pill-shaped solid walnut living room table with soft bullnose edge.', categorySlug: 'tables', subcategory: 'Centre', roomTags: ['living'], styleTags: ['warm-modern'], priceRs: 21400, material: 'Solid Walnut', finish: 'Matte Walnut', colorName: 'Walnut', colorHex: '#4E2F1B', w: 120, d: 65, h: 38, img: WELLAND_IMAGES.livingSofa },
  { id: 'prod-ex-13', slug: 'porch-hanging-swing', sku: 'WLD-OD-003', name: 'Verandah brass-chain teak swing', subtitle: 'Two-seat suspended jhula crafted in weather-seasoned teak with solid brass links.', categorySlug: 'outdoor', subcategory: 'Swings', roomTags: ['balcony'], styleTags: ['craft'], priceRs: 32800, material: 'Solid Teak & Brass', finish: 'Exterior Matte', colorName: 'Teak', colorHex: '#84522A', w: 130, d: 62, h: 60, seatingCount: 2, img: WELLAND_IMAGES.teakDoor, searchTerms: ['jhula', 'swing', 'balcony swing'] },
  { id: 'prod-ex-14', slug: 'cafe-round-table', sku: 'WLD-CM-003', name: 'Bistro oak cafe table', subtitle: 'Weighted cast-base square-edge cafe table suited to hospitality seating.', categorySlug: 'commercial', subcategory: 'Cafe Seating', roomTags: ['dining'], styleTags: ['industrial'], priceRs: 14800, material: 'Solid Oak & Cast Iron', finish: 'Warm Oak', colorName: 'Oak', colorHex: '#8E6139', w: 75, d: 75, h: 75, seatingCount: 2, img: WELLAND_IMAGES.diningGather },
  { id: 'prod-ex-15', slug: 'wide-modular-sectional', sku: 'WLD-SF-006', name: 'Pavilion six-seat sectional', subtitle: 'Deep lounge sectional configured for open-plan family rooms.', categorySlug: 'sofas', subcategory: 'Sectionals', roomTags: ['living'], styleTags: ['warm-modern'], priceRs: 82500, material: 'Solid Timber & Linen', finish: 'Oatmeal', colorName: 'Oatmeal', colorHex: '#D9CFC0', w: 315, d: 185, h: 80, seatingCount: 6, img: WELLAND_IMAGES.livingSofa },
  { id: 'prod-ex-16', slug: 'slatted-oak-cabinet', sku: 'WLD-ST-005', name: 'Tempo low storage cabinet', subtitle: 'Compact hall or dining chest with push-latch oak doors.', categorySlug: 'storage', subcategory: 'Cabinets', roomTags: ['living', 'dining'], styleTags: ['minimal'], priceRs: 22900, material: 'Oak Veneer', finish: 'Natural Oak', colorName: 'Oak', colorHex: '#9C724A', w: 118, d: 40, h: 74, storageType: 'hinged', img: WELLAND_IMAGES.timberJoinery },
  { id: 'prod-ex-17', slug: 'enclosed-pooja-cabinet', sku: 'WLD-PJ-003', name: 'Lotus enclosed teak pooja cabinet', subtitle: 'Freestanding mandir with pocket-retracting jaali shutters.', categorySlug: 'pooja-units', subcategory: 'Enclosed Cabinets', roomTags: ['living'], styleTags: ['craft'], priceRs: 34500, material: 'Seasoned Indian Teak', finish: 'Warm Amber', colorName: 'Teak', colorHex: '#854C25', w: 86, d: 48, h: 168, storageType: 'hinged', img: WELLAND_IMAGES.teakDoor, searchTerms: ['mandir', 'enclosed pooja'] },
  { id: 'prod-ex-18', slug: 'modular-kitchen-base-unit', sku: 'WLD-KT-003', name: 'Form modular cutlery base unit', subtitle: 'Pre-fitted three-drawer lower kitchen cabinet ready for stone counter.', categorySlug: 'kitchen', subcategory: 'Modular Units', roomTags: ['dining'], styleTags: ['modular'], priceRs: 21800, material: 'BWR Ply & Soft-Close Channels', finish: 'Smoked Walnut', colorName: 'Walnut', colorHex: '#472B19', w: 80, d: 58, h: 82, storageType: 'drawer', img: WELLAND_IMAGES.wardrobeSliding },
];

export const INITIAL_PRODUCTS: Product[] = RAW_PRODUCTS.map(buildProduct);

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowLeft, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { buildShowroomScene, ShowroomRig } from '../three/buildShowroomScene';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { WELLAND_IMAGES } from '../data/assets';

const REEL_MAX = 9.8;
const KEYS: [number, number][] = [
  [0, 0],
  [4.3, 3.62],
  [6.0, 3.95],
  [7.0, 4.3],
  [7.6, 4.45],
  [8.6, 5.96],
  [9.8, 6.12],
];

const CHAPTERS = [
  { label: 'Entry', t: 0.4, p: 0.4 / REEL_MAX },
  { label: 'Living & Dining', t: 2.3, p: 2.3 / REEL_MAX },
  { label: 'Bedroom', t: 3.9, p: 3.9 / REEL_MAX },
  { label: 'Wardrobe', t: 5.1, p: 5.1 / REEL_MAX },
  { label: 'Pieces', t: 6.9, p: 6.9 / REEL_MAX },
  { label: 'Floor Plan', t: 9.2, p: 9.2 / REEL_MAX },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeIn = (x: number) => x * x * x;
const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function mapReelToFilm(T: number): number {
  for (let i = 0; i < KEYS.length - 1; i += 1) {
    const [t0, f0] = KEYS[i];
    const [t1, f1] = KEYS[i + 1];
    if (T >= t0 && T <= t1) {
      const k = (T - t0) / Math.max(0.0001, t1 - t0);
      return f0 + (f1 - f0) * k;
    }
  }
  return KEYS[KEYS.length - 1][1];
}

export const ShowroomPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { products } = useStore();

  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  const [T, setT] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const [wardrobeExpanded, setWardrobeExpanded] = useState(false);
  const [focusedCardIdx, setFocusedCardIdx] = useState(2);
  const [manualSlide, setManualSlide] = useState<number | null>(null);
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const wardrobeProduct = useMemo(
    () => products.find((p) => p.slug === 'mira-sliding-wardrobe') ?? products[0],
    [products]
  );
  const bedProduct = useMemo(
    () => products.find((p) => p.slug === 'nila-queen-hydraulic-bed') ?? products[0],
    [products]
  );
  const bedsideProduct = useMemo(
    () => products.find((p) => p.slug === 'drift-floating-bedside-table') ?? products[0],
    [products]
  );

  const fanCards = useMemo(
    () => [bedProduct, wardrobeProduct, bedsideProduct],
    [bedProduct, wardrobeProduct, bedsideProduct]
  );

  // Jump to chapter query param on entry
  useEffect(() => {
    const ch = Number(searchParams.get('chapter'));
    if (!Number.isNaN(ch) && ch >= 0 && ch < CHAPTERS.length && trackRef.current) {
      const maxScroll = Math.max(1, trackRef.current.scrollHeight - window.innerHeight);
      window.scrollTo({ top: CHAPTERS[ch].p * maxScroll, behavior: 'auto' });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [searchParams]);

  // Reset manual overview slide on reverse scroll out of chapter 8.6–9.8
  useEffect(() => {
    if (T < 8.8 && manualSlide !== null) {
      setManualSlide(null);
    }
  }, [T, manualSlide]);

  // Initialize Three.js reversible showroom once
  useEffect(() => {
    if (reducedMotion || !canvasHostRef.current) {
      return;
    }

    const host = canvasHostRef.current;
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const gpu = String(probe.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(window.innerWidth, window.innerHeight);
    host.appendChild(renderer.domElement);

    const rig: ShowroomRig = buildShowroomScene(
      renderer.capabilities.getMaxAnisotropy(),
      isSoftwareGl
    );

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    rig.scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 40);

    // Smooth camera spline paths (natural eye height until overhead lift)
    const camPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.05, 1.55, 6.2),  // f=0: outside teak entrance door
      new THREE.Vector3(-0.05, 1.55, 3.0),  // f=1.6: glide past entry threshold
      new THREE.Vector3(0.05, 1.55, -0.4),  // f=2.6: pass living & dining
      new THREE.Vector3(-1.6, 1.52, -2.8),  // f=3.4: turning left into bedroom
      new THREE.Vector3(-3.3, 1.5, -2.7),   // f=3.8: bedroom & wardrobe framing
      new THREE.Vector3(-3.3, 1.5, -2.7),   // f=4.4: hold at wardrobe/bed
      new THREE.Vector3(-1.6, 8.6, 3.4),    // f=6.0: overhead dollhouse lift
      new THREE.Vector3(-1.6, 9.2, 2.8),    // f=6.12: gentle overhead hold
    ]);

    const lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.45, 2.2),
      new THREE.Vector3(0.3, 1.38, -0.5),
      new THREE.Vector3(-0.4, 1.35, -3.4),
      new THREE.Vector3(-4.2, 1.3, -4.6),
      new THREE.Vector3(-6.2, 1.25, -3.6),
      new THREE.Vector3(-6.2, 1.25, -3.6),
      new THREE.Vector3(-1.6, 0.2, -1.6),
      new THREE.Vector3(-1.6, 0.2, -1.8),
    ]);

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.fov = w < 768 ? 60 : 48;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    onResize();

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let p = 0;
    let lastTime = performance.now();
    let lastUiUpdate = 0;
    let raf = 0;
    let disposed = false;

    const tempPos = new THREE.Vector3();
    const tempLook = new THREE.Vector3();
    const tempMat = new THREE.Matrix4();
    const targetQuat = new THREE.Quaternion();
    const currentQuat = new THREE.Quaternion();
    camera.getWorldQuaternion(currentQuat);

    const frame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const track = trackRef.current;
      const trackTop = track ? track.offsetTop : 0;
      const maxScroll = track ? Math.max(1, track.scrollHeight - window.innerHeight) : 1;
      const target = clamp((window.scrollY - trackTop) / maxScroll, 0, 1);

      p += (target - p) * (1 - Math.exp(-7 * dt));
      const reelT = p * REEL_MAX;
      const filmTime = mapReelToFilm(reelT);
      const u = clamp(filmTime / 6.12, 0, 1);

      // Update camera spline & quaternion slerp
      camPosCurve.getPoint(u, tempPos);
      lookCurve.getPoint(u, tempLook);
      camera.position.copy(tempPos);
      tempMat.lookAt(camera.position, tempLook, camera.up);
      targetQuat.setFromRotationMatrix(tempMat);
      currentQuat.slerp(targetQuat, 1 - Math.exp(-10 * dt));
      camera.quaternion.copy(currentQuat);

      // Drive mechanical parts strictly from absolute reelT (reversible on scroll up!)
      const doorProgress = easeIO(lin(reelT, 0.0, 1.65));
      rig.doorPivot.rotation.y = doorProgress * THREE.MathUtils.degToRad(95);

      const wardrobeOpen = easeIO(lin(reelT, 4.3, 5.4));
      rig.wardrobeSlidingDoor.position.x = -wardrobeOpen * 0.92;

      const bedLift = easeIO(lin(reelT, 3.6, 4.2)) * (1 - easeIO(lin(reelT, 5.8, 6.4)));
      rig.bedLiftGroup.rotation.x = -bedLift * THREE.MathUtils.degToRad(18);

      // Fade ceiling & near right wall during overhead dollhouse lift (T 7.6–8.6)
      const liftFade = easeIO(lin(reelT, 7.6, 8.35));
      rig.ceilingGroup.visible = liftFade < 0.98;
      rig.nearWallMats.forEach((m) => {
        m.opacity = 1 - liftFade;
      });

      renderer.render(rig.scene, camera);

      if (now - lastUiUpdate > 32) {
        lastUiUpdate = now;
        setT(reelT);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      envTex.dispose();
      rig.dispose();
      renderer.dispose();
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement);
    };
  }, [reducedMotion]);

  const jumpToChapter = (pVal: number) => {
    if (!trackRef.current) return;
    const maxScroll = Math.max(1, trackRef.current.scrollHeight - window.innerHeight);
    window.scrollTo({ top: pVal * maxScroll, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  // Timeline beat alphas
  const entryAlpha = 1 - easeIn(lin(T, 1.35, 1.85));
  const livingSignIn = easeOut(lin(T, 1.5, 2.0));
  const livingSignOut = easeIn(lin(T, 2.9, 3.4));
  const livingSignAlpha = livingSignIn * (1 - livingSignOut);
  const wallIn = easeOut(lin(T, 3.3, 4.1));
  const wallOut = easeIn(lin(T, 6.0, 6.6));
  const wallAlpha = wallIn * (1 - wallOut);

  const wardIn = easeOut(lin(T, 4.2, 4.6));
  const wardOut = lin(T, 5.95, 6.3);
  const wardAlpha = wardIn * (1 - wardOut);

  const fanOut = easeIn(lin(T, 7.35, 7.95));
  const overIn = easeOut(lin(T, 7.7, 8.15));
  const autoSlide = lin(T, 8.85, 9.35);
  const activeOverSlide = manualSlide ?? (autoSlide >= 0.5 ? 1 : 0);

  // Fallback for reduced motion or WebGL failure
  if (webglFailed || reducedMotion) {
    const stills = [
      { title: 'Step inside.', subtitle: 'Aranya fluted teak entrance door', img: WELLAND_IMAGES.teakDoor, href: '/product/aranya-fluted-teak-entrance-door', cta: 'View door' },
      { title: 'Living & Dining', subtitle: 'Cove sofa & Gather teak dining set', img: WELLAND_IMAGES.livingSofa, href: '/room/living', cta: 'Explore living' },
      { title: 'Rest easy.', subtitle: 'Nila queen hydraulic bed', img: WELLAND_IMAGES.bedroomBed, href: '/product/nila-queen-hydraulic-bed', cta: 'View bed' },
      { title: 'Mira sliding wardrobe', subtitle: 'Smoked walnut & slatted oak', img: WELLAND_IMAGES.wardrobeSliding, href: '/product/mira-sliding-wardrobe', cta: 'Configure wardrobe' },
    ];
    return (
      <div className="min-h-screen bg-[#150B04] text-white">
        <div className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-8 h-16 bg-[#150B04]/90 border-b border-white/10">
          <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm text-white/85 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Exit tour
          </button>
          <span className="font-display font-extrabold tracking-[0.14em] text-sm">WELLAND</span>
          <Link to="/categories" className="text-sm text-[#E8B48A] hover:underline">Skip to categories</Link>
        </div>
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12 space-y-12">
          <p className="text-sm text-white/70">
            Showing the static showroom sequence (reduced motion or WebGL unavailable).
          </p>
          {stills.map((s) => (
            <div key={s.title} className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center border-b border-white/10 pb-12">
              <div className="md:col-span-7 aspect-video rounded-xl overflow-hidden bg-[#241309]">
                <img src={s.img} alt={s.subtitle} className="w-full h-full object-cover" />
              </div>
              <div className="md:col-span-5 space-y-4">
                <h2 className="font-display font-extrabold text-3xl">{s.title}</h2>
                <p className="text-white/75">{s.subtitle}</p>
                <Link to={s.href} className="inline-block px-6 py-2.5 rounded-full bg-[#E8B48A] text-[#150B04] text-sm font-semibold">
                  {s.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#150B04] text-white relative">
      {/* Scroll track: 900svh desktop / 450svh mobile */}
      <div ref={trackRef} className="relative h-[450svh] md:h-[900svh]">
        {/* Sticky 100svh stage */}
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
          {/* Lightweight poster underneath while 3D warms up */}
          <img
            src={WELLAND_IMAGES.teakDoor}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />

          {/* Three.js Canvas Host */}
          <div ref={canvasHostRef} className="absolute inset-0 w-full h-full" />

          {/* Subtle gradient vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#150B04]/55 via-transparent to-[#150B04]/50"
          />

          {/* Top Bar */}
          <div className="absolute top-0 left-0 right-0 z-30 h-16 md:h-20 px-4 sm:px-8 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#150B04]/55 border border-white/25 text-white text-[13px] font-medium hover:bg-[#150B04]/80 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Exit tour
            </button>

            <span className="font-display font-extrabold tracking-[0.16em] text-[14px] hidden sm:inline">
              WELLAND
            </span>

            <Link
              to="/categories"
              className="text-[13px] font-medium text-[#E8B48A] hover:text-white transition-colors underline underline-offset-4"
            >
              Skip to categories
            </Link>
          </div>

          {/* T 0–1.65: Step inside */}
          <div
            style={{
              opacity: entryAlpha,
              transform: `translateY(${(1 - entryAlpha) * -18}px)`,
              visibility: entryAlpha < 0.02 ? 'hidden' : 'visible',
            }}
            className="pointer-events-none absolute left-5 sm:left-10 bottom-24 sm:bottom-28 z-20 max-w-md transition-opacity duration-200"
          >
            <p className="text-[12px] tracking-[0.16em] uppercase text-[#E8B48A] mb-2">Scroll to walk inside</p>
            <h1 className="font-display font-extrabold text-[44px] sm:text-[68px] leading-[0.92] hero-headline-skew">
              Step inside.
            </h1>
            <p className="font-showroom text-[14px] sm:text-[16px] text-white/80 mt-3">
              The fluted teak entrance swings open on its real hinges as you scroll down.
            </p>
          </div>

          {/* T 1.65–3.4: Suspended Living / Dining sign */}
          <div
            style={{
              opacity: livingSignAlpha,
              transform: `translate(-50%, -50%) scale(${0.85 + livingSignIn * 0.4})`,
              visibility: livingSignAlpha < 0.02 ? 'hidden' : 'visible',
            }}
            className="pointer-events-none absolute top-[24%] left-1/2 z-20 text-center whitespace-nowrap"
          >
            <p className="font-display font-bold uppercase text-[24px] sm:text-[36px] tracking-[0.06em] text-white">
              Living / Dining
            </p>
            <p className="font-showroom text-[11px] sm:text-[12px] uppercase tracking-[0.3em] text-[#E8B48A] mt-1">
              Scroll forward to bedroom
            </p>
          </div>

          {/* T 3.4–4.3: Wall Slogan "Rest easy." */}
          <div
            style={{
              opacity: wallAlpha * 0.92,
              transform: `translate(${(1 - wallIn) * 60 - wallOut * 80}px, 0) perspective(900px) rotateY(-10deg)`,
              visibility: wallAlpha < 0.02 ? 'hidden' : 'visible',
            }}
            className="pointer-events-none absolute top-[22%] right-6 sm:right-14 z-20 text-right"
          >
            <p className="font-display font-extrabold uppercase text-[40px] sm:text-[72px] leading-[0.9] text-white/90">
              Rest
              <br />
              easy.
            </p>
          </div>

          {/* T 4.3–6.0: Frosted espresso Wardrobe card */}
          {wardrobeProduct && (
            <div
              style={{
                opacity: wardAlpha,
                transform: `translateY(${(1 - wardIn) * 18}px) perspective(1000px) rotateY(8deg)`,
                visibility: wardAlpha < 0.02 ? 'hidden' : 'visible',
                pointerEvents: wardAlpha > 0.4 ? 'auto' : 'none',
              }}
              onMouseEnter={() => setWardrobeExpanded(true)}
              onMouseLeave={() => setWardrobeExpanded(false)}
              className="glass-espresso absolute left-4 sm:left-10 top-1/2 -translate-y-1/2 z-20 w-[calc(100vw-2rem)] max-w-[330px] p-5"
            >
              <div className="flex gap-3.5 items-start">
                <img
                  src={wardrobeProduct.images[0]}
                  alt={wardrobeProduct.name}
                  className="w-16 h-20 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#E8B48A]">Wardrobe</p>
                  <h3 className="font-display font-extrabold text-[17px] leading-tight mt-0.5">{wardrobeProduct.name}</h3>
                  <p className="text-[12px] text-white/75 mt-1">{wardrobeProduct.primaryFinish} · {wardrobeProduct.dimensions.widthCm} cm</p>
                  <p className="text-[15px] font-semibold text-white tabular-nums mt-1">{formatINR(wardrobeProduct.pricePaise)}</p>
                </div>
              </div>

              {wardrobeExpanded && (
                <p className="text-[12px] text-white/80 leading-relaxed mt-3 pt-3 border-t border-white/15">
                  Soft-close two-track sliding panels reveal oak shelves, hanging rail, and brass-pulled drawers without needing swing clearance.
                </p>
              )}

              <div className="mt-4 flex items-center gap-2.5">
                <Link
                  to={`/product/${wardrobeProduct.slug}`}
                  className="px-4 py-2 rounded-full bg-[#E8B48A] text-[#150B04] text-[13px] font-semibold hover:bg-[#f0c5a0] transition-colors"
                >
                  View details
                </Link>
                <button
                  type="button"
                  onClick={() => setWardrobeExpanded((v) => !v)}
                  className="px-4 py-2 rounded-full border border-white/55 text-white text-[13px] font-medium hover:bg-white/10 transition-colors"
                >
                  {wardrobeExpanded ? 'Close notes' : 'See inside'}
                </button>
              </div>
            </div>
          )}

          {/* T 6.0–7.6: Three shoppable cards fan (Bed, Wardrobe, Bedside) */}
          <div
            style={{
              opacity: T >= 6.0 && T <= 8.05 ? 1 - fanOut : 0,
              visibility: T >= 6.0 && T <= 8.05 ? 'visible' : 'hidden',
              pointerEvents: T > 6.3 && T < 7.6 ? 'auto' : 'none',
            }}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center px-4"
          >
            {/* Desktop receding perspective fan */}
            <div className="hidden md:flex items-end justify-center gap-0" style={{ perspective: '1200px' }}>
              {fanCards.map((prod, i) => {
                const t0 = [6.15, 6.35, 6.75][i];
                const k = easeOut(lin(T, t0, t0 + 0.35));
                const baseScale = [0.78, 0.89, 1][i];
                const isFocused = focusedCardIdx === i;
                return (
                  <article
                    key={prod.id}
                    onMouseEnter={() => setFocusedCardIdx(i)}
                    onFocus={() => setFocusedCardIdx(i)}
                    tabIndex={0}
                    style={{
                      opacity: k,
                      transform: `perspective(1200px) rotateY(${isFocused ? -6 : -16}deg) translateY(${(1 - k) * 26 - (isFocused ? 18 : 0)}px) scale(${isFocused ? Math.max(baseScale, 1.04) : baseScale})`,
                      zIndex: isFocused ? 5 : i + 1,
                    }}
                    className="glass-espresso w-[240px] -mr-3 p-3.5 transition-transform duration-500 ease-arch cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#E8B48A]"
                  >
                    <img src={prod.images[0]} alt={prod.name} className="w-full h-36 object-cover rounded-lg mb-3" />
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E8B48A]">{prod.primaryFinish}</p>
                    <h4 className="font-display font-bold text-[15px] leading-snug mt-0.5 line-clamp-1">{prod.name}</h4>
                    <p className="text-[14px] font-semibold text-white tabular-nums mt-1">{formatINR(prod.pricePaise)}</p>
                    <Link
                      to={`/product/${prod.slug}`}
                      className="mt-3 w-full inline-flex items-center justify-center h-9 rounded-full bg-[#E8B48A] text-[#150B04] text-[12px] font-semibold"
                    >
                      Configure piece
                    </Link>
                  </article>
                );
              })}
            </div>

            {/* Mobile single swipeable card */}
            <div className="md:hidden w-full max-w-[300px]">
              {(() => {
                const prod = fanCards[focusedCardIdx] ?? fanCards[0];
                return (
                  <article className="glass-espresso p-4">
                    <img src={prod.images[0]} alt={prod.name} className="w-full h-40 object-cover rounded-lg mb-3" />
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E8B48A]">{prod.primaryFinish}</p>
                    <h4 className="font-display font-bold text-[16px] mt-0.5">{prod.name}</h4>
                    <p className="text-[15px] font-semibold tabular-nums mt-1">{formatINR(prod.pricePaise)}</p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <Link
                        to={`/product/${prod.slug}`}
                        className="flex-1 inline-flex items-center justify-center h-10 rounded-full bg-[#E8B48A] text-[#150B04] text-[13px] font-semibold"
                      >
                        View piece
                      </Link>
                      <button
                        type="button"
                        onClick={() => setFocusedCardIdx((i) => (i + 1) % fanCards.length)}
                        aria-label="Next featured piece"
                        className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })()}
            </div>
          </div>

          {/* T 8.6–9.8: Overhead Dollhouse Floor Plan Overview Crossfade */}
          <div
            style={{
              opacity: overIn,
              visibility: overIn < 0.02 ? 'hidden' : 'visible',
              pointerEvents: overIn > 0.5 ? 'auto' : 'none',
            }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center"
          >
            <div className="max-w-2xl">
              {activeOverSlide === 0 ? (
                <div className="animate-fade-in">
                  <p className="text-[12px] uppercase tracking-[0.18em] text-[#E8B48A] mb-3 inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" /> Floor Plan Overview
                  </p>
                  <h2 className="font-display font-extrabold uppercase text-[42px] sm:text-[72px] leading-[0.94] drop-shadow-xl">
                    Shop this room.
                  </h2>
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      to="/room/bedroom"
                      className="px-7 py-3 rounded-full bg-[#E8B48A] text-[#150B04] text-[14px] font-semibold hover:bg-[#f0c5a0] transition-colors"
                    >
                      Open bedroom set
                    </Link>
                    <Link
                      to="/room/living"
                      className="px-6 py-3 rounded-full border border-white/65 bg-[#150B04]/40 text-white text-[14px] font-medium hover:bg-white/10 transition-colors"
                    >
                      Open living room
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="animate-fade-in">
                  <p className="font-showroom text-[20px] sm:text-[26px] text-white/90">
                    Measured for your walls and ceiling height.
                  </p>
                  <h2 className="font-display font-extrabold uppercase text-[38px] sm:text-[62px] leading-[0.96] mt-3 drop-shadow-xl">
                    Design your own.
                  </h2>
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      to="/custom?type=Fitted%20Wardrobe"
                      className="px-7 py-3 rounded-full bg-[#E8B48A] text-[#150B04] text-[14px] font-semibold hover:bg-[#f0c5a0] transition-colors"
                    >
                      Start custom quote
                    </Link>
                    <Link
                      to="/measurements"
                      className="px-6 py-3 rounded-full border border-white/65 bg-[#150B04]/40 text-white text-[14px] font-medium hover:bg-white/10 transition-colors"
                    >
                      Book measurement
                    </Link>
                  </div>
                </div>
              )}

              {/* Overview arrows & bars */}
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  aria-label="Previous overview slide"
                  onClick={() => setManualSlide(0)}
                  className="w-10 h-10 rounded-full border border-white/50 bg-[#150B04]/40 flex items-center justify-center hover:bg-white/15"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  {[0, 1].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Show overview slide ${idx + 1}`}
                      onClick={() => setManualSlide(idx)}
                      className={`h-[3px] rounded-full transition-all duration-300 ${
                        activeOverSlide === idx ? 'w-8 bg-white' : 'w-3 bg-white/40'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Next overview slide"
                  onClick={() => setManualSlide(1)}
                  className="w-10 h-10 rounded-full border border-white/50 bg-[#150B04]/40 flex items-center justify-center hover:bg-white/15"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Chapter Progress Rail */}
          <div className="absolute bottom-5 inset-x-4 z-30 flex items-center justify-center">
            <div className="flex items-center gap-1 sm:gap-2 px-3 py-2 rounded-full bg-[#150B04]/75 border border-white/15 overflow-x-auto no-scrollbar max-w-full">
              {CHAPTERS.map((ch) => {
                const active = Math.abs(T - ch.t) < 0.9;
                return (
                  <button
                    key={ch.label}
                    type="button"
                    onClick={() => jumpToChapter(ch.p)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap transition-colors ${
                      active ? 'bg-[#E8B48A] text-[#150B04]' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {ch.label}
                  </button>
                );
              })}
              <span className="hidden sm:inline text-[11px] text-white/45 pl-2 pr-1 tabular-nums">
                {T.toFixed(1)}s
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

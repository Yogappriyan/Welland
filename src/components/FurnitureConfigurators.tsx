import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCw } from 'lucide-react';
import { ProductDimensions } from '../types/store';

interface ConfigChange {
  (config: Record<string, string | number | boolean>): void;
}

/* ---------------- DOOR CONFIGURATOR ---------------- */
export const DoorConfigurator: React.FC<{ onChange: ConfigChange }> = ({ onChange }) => {
  const [widthMm, setWidthMm] = useState(914);
  const [heightMm, setHeightMm] = useState(2134);
  const [thicknessMm, setThicknessMm] = useState(45);
  const [leafType, setLeafType] = useState<'single' | 'double'>('single');
  const [swing, setSwing] = useState<'inward' | 'outward'>('inward');
  const [hinge, setHinge] = useState<'left' | 'right'>('left');
  const [frame, setFrame] = useState('Solid teak frame');
  const [hardware, setHardware] = useState('Aged brass pull');
  const [previewOpen, setPreviewOpen] = useState(true);

  const isNonStandard = widthMm < 700 || widthMm > 1150 || heightMm < 1950 || heightMm > 2450 || leafType === 'double';

  const emit = (next: Partial<{
    widthMm: number; heightMm: number; thicknessMm: number; leafType: 'single' | 'double';
    swing: 'inward' | 'outward'; hinge: 'left' | 'right'; frame: string; hardware: string;
  }>) => {
    const merged = { widthMm, heightMm, thicknessMm, leafType, swing, hinge, frame, hardware, ...next };
    onChange({
      openingMm: `${merged.widthMm}×${merged.heightMm}×${merged.thicknessMm} mm`,
      leafType: merged.leafType,
      swing: merged.swing,
      hinge: merged.hinge,
      frame: merged.frame,
      hardware: merged.hardware,
    });
  };

  // Top-down swing arc geometry (viewed from outside looking into the room)
  const doorW = 92;
  const wallY = 100;
  const leftX = 64;
  const rightX = leftX + doorW;
  const swingSign = swing === 'inward' ? -1 : 1; // inward goes UP on diagram (inside room)
  const angle = previewOpen ? 72 : 0;

  return (
    <div className="rounded-xl border border-[#E8E4DF] bg-[#F7F5F2]/50 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[14px] font-semibold text-[#1A1A1A]">Configure opening &amp; swing</h3>
        <button
          type="button"
          onClick={() => setPreviewOpen((v) => !v)}
          className="text-[12px] font-medium text-[#774424] underline underline-offset-4"
        >
          {previewOpen ? 'Close leaf' : 'Open leaf'}
        </button>
      </div>

      {/* Top-down SVG swing diagram */}
      <div className="bg-white rounded-lg border border-[#E8E4DF] p-3">
        <svg viewBox="0 0 220 190" className="w-full max-w-[260px] mx-auto block" role="img" aria-label="Top-down door swing diagram viewed from outside">
          <text x="110" y="18" textAnchor="middle" fontSize="9" fill="#5C5550">Inside room</text>
          <text x="110" y="182" textAnchor="middle" fontSize="9" fill="#5C5550">Outside (viewing side)</text>
          {/* Wall jambs */}
          <rect x="14" y={wallY - 4} width="50" height="8" fill="#311508" />
          <rect x={rightX} y={wallY - 4} width="50" height="8" fill="#311508" />
          {/* Door leaf */}
          {leafType === 'single' ? (
            <g
              transform={`translate(${hinge === 'left' ? leftX : rightX}, ${wallY}) rotate(${
                hinge === 'left' ? swingSign * angle : -swingSign * angle
              })`}
              style={{ transition: 'transform 450ms cubic-bezier(0.16,1,0.3,1)' }}
            >
              <rect
                x={hinge === 'left' ? 0 : -doorW}
                y={-3}
                width={doorW}
                height={6}
                rx="1"
                fill="#C06B35"
              />
            </g>
          ) : (
            <>
              <g
                transform={`translate(${leftX}, ${wallY}) rotate(${swingSign * angle})`}
                style={{ transition: 'transform 450ms cubic-bezier(0.16,1,0.3,1)' }}
              >
                <rect x="0" y="-3" width={doorW / 2} height="6" rx="1" fill="#C06B35" />
              </g>
              <g
                transform={`translate(${rightX}, ${wallY}) rotate(${-swingSign * angle})`}
                style={{ transition: 'transform 450ms cubic-bezier(0.16,1,0.3,1)' }}
              >
                <rect x={-doorW / 2} y="-3" width={doorW / 2} height="6" rx="1" fill="#C06B35" />
              </g>
            </>
          )}
          {/* Hinge pins */}
          {(leafType === 'double' || hinge === 'left') && <circle cx={leftX} cy={wallY} r="4" fill="#150B04" />}
          {(leafType === 'double' || hinge === 'right') && <circle cx={rightX} cy={wallY} r="4" fill="#150B04" />}
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2.5 text-[12px]">
        <label className="space-y-1">
          <span className="text-[#5C5550] block">Width (mm)</span>
          <input
            type="number"
            value={widthMm}
            onChange={(e) => {
              const v = Number(e.target.value) || 914;
              setWidthMm(v);
              emit({ widthMm: v });
            }}
            className="w-full px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white tabular-nums"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[#5C5550] block">Height (mm)</span>
          <input
            type="number"
            value={heightMm}
            onChange={(e) => {
              const v = Number(e.target.value) || 2134;
              setHeightMm(v);
              emit({ heightMm: v });
            }}
            className="w-full px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white tabular-nums"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[#5C5550] block">Thick (mm)</span>
          <input
            type="number"
            value={thicknessMm}
            onChange={(e) => {
              const v = Number(e.target.value) || 45;
              setThicknessMm(v);
              emit({ thicknessMm: v });
            }}
            className="w-full px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white tabular-nums"
          />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2 text-[12px]">
        <select
          value={leafType}
          onChange={(e) => {
            const v = e.target.value as 'single' | 'double';
            setLeafType(v);
            emit({ leafType: v });
          }}
          className="px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white"
        >
          <option value="single">Single leaf</option>
          <option value="double">Double leaf</option>
        </select>
        <select
          value={swing}
          onChange={(e) => {
            const v = e.target.value as 'inward' | 'outward';
            setSwing(v);
            emit({ swing: v });
          }}
          className="px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white"
        >
          <option value="inward">Inward swing</option>
          <option value="outward">Outward swing</option>
        </select>
        <select
          value={hinge}
          onChange={(e) => {
            const v = e.target.value as 'left' | 'right';
            setHinge(v);
            emit({ hinge: v });
          }}
          className="px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white"
        >
          <option value="left">Left hinge</option>
          <option value="right">Right hinge</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[12px]">
        <select
          value={frame}
          onChange={(e) => { setFrame(e.target.value); emit({ frame: e.target.value }); }}
          className="px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white"
        >
          <option>Solid teak frame</option>
          <option>Existing frame (leaf only)</option>
        </select>
        <select
          value={hardware}
          onChange={(e) => { setHardware(e.target.value); emit({ hardware: e.target.value }); }}
          className="px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white"
        >
          <option>Aged brass pull</option>
          <option>Matte black mortise</option>
          <option>No hardware (prep only)</option>
        </select>
      </div>

      {isNonStandard && (
        <div className="text-[12px] text-[#774424] bg-[#E8B48A]/20 border border-[#E8B48A]/40 rounded-lg p-3">
          These dimensions or leaf style are custom-sized.{' '}
          <Link
            to={`/custom?type=Made-to-size%20Door&w=${widthMm}&h=${heightMm}&t=${thicknessMm}&hinge=${hinge}&swing=${swing}`}
            className="font-semibold underline underline-offset-2"
          >
            Request a custom door quote
          </Link>
        </div>
      )}
    </div>
  );
};

/* ---------------- BED CONFIGURATOR ---------------- */
export const BedConfigurator: React.FC<{ onChange: ConfigChange }> = ({ onChange }) => {
  const [size, setSize] = useState<'Queen' | 'King'>('Queen');
  const [storage, setStorage] = useState<'Hydraulic lift' | 'Side drawers' | 'No storage'>('Hydraulic lift');
  const [lifted, setLifted] = useState(false);

  const mattressText = size === 'Queen' ? '152 × 198 cm (60 × 78 in)' : '183 × 198 cm (72 × 78 in)';
  const outerText = size === 'Queen' ? '168 × 214 cm' : '196 × 214 cm';

  return (
    <div className="rounded-xl border border-[#E8E4DF] bg-[#F7F5F2]/50 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-[#1A1A1A]">Storage &amp; mattress sizing</h3>
        <button
          type="button"
          onClick={() => setLifted((v) => !v)}
          className="text-[12px] font-medium text-[#774424] underline underline-offset-4"
        >
          {lifted ? 'Close compartment' : 'Preview storage'}
        </button>
      </div>

      <div className="bg-white rounded-lg border border-[#E8E4DF] p-3">
        <svg viewBox="0 0 240 120" className="w-full max-w-[260px] mx-auto block" role="img" aria-label="Bed storage lift preview">
          <rect x="30" y="68" width="180" height="32" rx="2" fill="#4E2E19" />
          <rect x="30" y="26" width="12" height="74" rx="2" fill="#311508" />
          <rect x="44" y="72" width="160" height="24" fill="#2A170C" />
          <text x="124" y="88" textAnchor="middle" fontSize="9" fill="#E8B48A">{storage === 'No storage' ? 'Open frame' : 'Underbed storage vault'}</text>
          <g
            transform={`translate(42, 68) rotate(${lifted && storage === 'Hydraulic lift' ? -22 : 0})`}
            style={{ transition: 'transform 500ms cubic-bezier(0.16,1,0.3,1)' }}
          >
            <rect x="0" y="-16" width="166" height="16" rx="3" fill="#D8CEBE" stroke="#B6AA98" />
          </g>
          {lifted && storage === 'Side drawers' && (
            <rect x="65" y="78" width="58" height="26" rx="2" fill="#774424" />
          )}
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2.5 text-[12px]">
        <select
          value={size}
          onChange={(e) => {
            const v = e.target.value as 'Queen' | 'King';
            setSize(v);
            onChange({ mattressSize: v, storage });
          }}
          className="px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white"
        >
          <option value="Queen">Queen mattress</option>
          <option value="King">King mattress</option>
        </select>
        <select
          value={storage}
          onChange={(e) => {
            const v = e.target.value as 'Hydraulic lift' | 'Side drawers' | 'No storage';
            setStorage(v);
            onChange({ mattressSize: size, storage: v });
          }}
          className="px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white"
        >
          <option>Hydraulic lift</option>
          <option>Side drawers</option>
          <option>No storage</option>
        </select>
      </div>
      <div className="text-[12px] text-[#5C5550] space-y-0.5 tabular-nums">
        <p>Mattress size: <strong className="text-[#1A1A1A]">{mattressText}</strong> (mattress not included)</p>
        <p>Outer bed footprint: <strong className="text-[#1A1A1A]">{outerText}</strong></p>
      </div>
    </div>
  );
};

/* ---------------- WARDROBE CONFIGURATOR ---------------- */
export const WardrobeConfigurator: React.FC<{ onChange: ConfigChange }> = ({ onChange }) => {
  const [doorType, setDoorType] = useState<'Sliding' | 'Hinged'>('Sliding');
  const [layout, setLayout] = useState('Hanging + shelves + 2 drawers');
  const [mirror, setMirror] = useState(false);
  const [openView, setOpenView] = useState(false);

  return (
    <div className="rounded-xl border border-[#E8E4DF] bg-[#F7F5F2]/50 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-[#1A1A1A]">Internal layout &amp; door action</h3>
        <button
          type="button"
          onClick={() => setOpenView((v) => !v)}
          className="text-[12px] font-medium text-[#774424] underline underline-offset-4"
        >
          {openView ? 'Closed view' : 'Open view'}
        </button>
      </div>

      <div className="bg-white rounded-lg border border-[#E8E4DF] p-3">
        <svg viewBox="0 0 220 130" className="w-full max-w-[240px] mx-auto block" role="img" aria-label="Wardrobe open and closed preview">
          <rect x="30" y="12" width="160" height="106" fill="#311508" rx="2" />
          {/* Interior shelves */}
          <rect x="36" y="18" width="70" height="94" fill="#A47548" />
          <line x1="36" y1="42" x2="106" y2="42" stroke="#311508" strokeWidth="2" />
          <line x1="36" y1="68" x2="106" y2="68" stroke="#311508" strokeWidth="2" />
          <rect x="114" y="18" width="70" height="94" fill="#8A5E35" />
          <line x1="114" y1="34" x2="184" y2="34" stroke="#E8B48A" strokeWidth="2" />
          <rect x="122" y="84" width="54" height="22" fill="#C06B35" opacity="0.65" />
          {/* Sliding panel */}
          <rect
            x={openView ? 32 : 110}
            y="14"
            width="78"
            height="102"
            fill={mirror ? '#B9B3AA' : '#4A2B18'}
            stroke="#150B04"
            style={{ transition: 'x 450ms cubic-bezier(0.16,1,0.3,1)' }}
          />
          <rect
            x={openView ? 110 : 32}
            y="14"
            width="78"
            height="102"
            fill="#6E4425"
            stroke="#150B04"
            opacity={openView && doorType === 'Hinged' ? 0.3 : 1}
            style={{ transition: 'opacity 300ms' }}
          />
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[12px]">
        <select
          value={doorType}
          onChange={(e) => {
            const v = e.target.value as 'Sliding' | 'Hinged';
            setDoorType(v);
            onChange({ doorType: v, layout, mirror });
          }}
          className="px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white"
        >
          <option>Sliding</option>
          <option>Hinged</option>
        </select>
        <select
          value={layout}
          onChange={(e) => {
            setLayout(e.target.value);
            onChange({ doorType, layout: e.target.value, mirror });
          }}
          className="px-2.5 py-2 rounded-md border border-[#E8E4DF] bg-white"
        >
          <option>Hanging + shelves + 2 drawers</option>
          <option>Full shelving &amp; saree trays</option>
          <option>Dual hanging rails</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-[12px] text-[#1A1A1A]">
        <input
          type="checkbox"
          checked={mirror}
          onChange={(e) => {
            setMirror(e.target.checked);
            onChange({ doorType, layout, mirror: e.target.checked });
          }}
        />
        Add bronze-tinted dressing mirror panel
      </label>

      <p className="text-[12px] text-[#5C5550]">
        Required front clearance:{' '}
        <strong className="text-[#1A1A1A]">
          {doorType === 'Sliding' ? '0 cm door swing (50 cm standing room)' : '60 cm door swing clearance'}
        </strong>
      </p>
    </div>
  );
};

/* ---------------- WILL IT FIT? ROOM PLANNER ---------------- */
export const WillItFitTool: React.FC<{ dimensions: ProductDimensions; productName: string }> = ({
  dimensions,
  productName,
}) => {
  const [roomW, setRoomW] = useState(320);
  const [roomL, setRoomL] = useState(360);
  const [clearance, setClearance] = useState(60);
  const [rotated, setRotated] = useState(false);

  const itemW = rotated ? dimensions.depthCm : dimensions.widthCm;
  const itemD = rotated ? dimensions.widthCm : dimensions.depthCm;

  const remW = roomW - itemW;
  const remL = roomL - itemD;
  const fits = remW >= clearance && remL >= clearance;
  const limiting = remW < remL ? `Width leaves ${remW} cm` : `Length leaves ${remL} cm`;

  // Scale into 260×180 SVG box
  const scale = Math.min(240 / Math.max(roomW, 1), 160 / Math.max(roomL, 1));
  const rSvgW = roomW * scale;
  const rSvgL = roomL * scale;
  const iSvgW = Math.min(rSvgW, itemW * scale);
  const iSvgL = Math.min(rSvgL, itemD * scale);

  return (
    <div className="rounded-xl border border-[#E8E4DF] p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[#1A1A1A]">Will it fit?</h3>
          <p className="text-[12px] text-[#5C5550]">Planning estimate only — check lifts, stairs and doorways separately.</p>
        </div>
        <button
          type="button"
          onClick={() => setRotated((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-full border border-[#E8E4DF] hover:border-[#1A1A1A] transition-colors"
        >
          <RotateCw className="w-3.5 h-3.5" /> Rotate 90°
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2.5 text-[12px]">
        <label className="space-y-1">
          <span className="text-[#5C5550] block">Room width (cm)</span>
          <input
            type="number"
            value={roomW}
            onChange={(e) => setRoomW(Math.max(100, Number(e.target.value) || 320))}
            className="w-full px-2.5 py-2 rounded-md border border-[#E8E4DF] tabular-nums"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[#5C5550] block">Room length (cm)</span>
          <input
            type="number"
            value={roomL}
            onChange={(e) => setRoomL(Math.max(100, Number(e.target.value) || 360))}
            className="w-full px-2.5 py-2 rounded-md border border-[#E8E4DF] tabular-nums"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[#5C5550] block">Clearance (cm)</span>
          <input
            type="number"
            value={clearance}
            onChange={(e) => setClearance(Math.max(0, Number(e.target.value) || 0))}
            className="w-full px-2.5 py-2 rounded-md border border-[#E8E4DF] tabular-nums"
          />
        </label>
      </div>

      <div className="bg-[#F7F5F2] rounded-lg p-3 flex items-center justify-center">
        <svg viewBox="0 0 280 190" className="w-full max-w-[300px] block" role="img" aria-label={`Scaled footprint of ${productName} inside room`}>
          <rect
            x={(280 - rSvgW) / 2}
            y={(190 - rSvgL) / 2}
            width={rSvgW}
            height={rSvgL}
            fill="#FFFFFF"
            stroke="#1A1A1A"
            strokeWidth="1.5"
          />
          <rect
            x={(280 - iSvgW) / 2}
            y={(190 - iSvgL) / 2}
            width={iSvgW}
            height={iSvgL}
            fill={fits ? '#C06B35' : '#991B1B'}
            fillOpacity="0.8"
          />
          <text x="140" y="185" textAnchor="middle" fontSize="9" fill="#5C5550">
            Room {roomW}×{roomL} cm · Item {itemW}×{itemD} cm
          </text>
        </svg>
      </div>

      <p className={`text-[13px] font-medium ${fits ? 'text-[#2D5A36]' : 'text-[#8C2B1E]'}`}>
        {fits
          ? `Comfortable fit: ${limiting} total extra clearance (above your ${clearance} cm goal).`
          : `Tight fit: ${limiting}, which is below your ${clearance} cm walkway clearance target.`}
      </p>
    </div>
  );
};

import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CUSTOM_PROJECT_EXAMPLES } from '../data/catalogue';
import { submitQuoteRequest } from '../services/firestoreService';
import { createRefId, isValidPinCode } from '../utils/format';

export const CustomPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, toast } = useStore();

  const [itemType, setItemType] = useState(params.get('type') || 'Made-to-size Door');
  const [widthMm, setWidthMm] = useState(params.get('w') || '1050');
  const [heightMm, setHeightMm] = useState(params.get('h') || '2400');
  const [thicknessMm, setThicknessMm] = useState(params.get('t') || '45');
  const [hingeSide, setHingeSide] = useState(params.get('hinge') || 'left');
  const [swingDirection, setSwingDirection] = useState(params.get('swing') || 'inward');
  const [material, setMaterial] = useState('Seasoned Indian Teak');
  const [finish, setFinish] = useState('Warm Matte Oil');
  const [budgetRange, setBudgetRange] = useState('₹40,000 – ₹80,000');
  const [pinCode, setPinCode] = useState('');
  const [contact, setContact] = useState(user?.email || '');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) {
      navigate(`/login?returnTo=${encodeURIComponent('/custom')}`);
      return;
    }
    if (!isValidPinCode(pinCode)) {
      setError('Enter a valid 6-digit Indian PIN code.');
      return;
    }
    setSaving(true);
    try {
      const refId = createRefId('QT');
      await submitQuoteRequest({
        quoteId: refId,
        itemType,
        dimensionsSummary: `${widthMm} × ${heightMm} × ${thicknessMm} mm`,
        widthMm: Number(widthMm) || undefined,
        heightMm: Number(heightMm) || undefined,
        thicknessMm: Number(thicknessMm) || undefined,
        hingeSide: itemType.toLowerCase().includes('door') ? hingeSide : undefined,
        swingDirection: itemType.toLowerCase().includes('door') ? swingDirection : undefined,
        material,
        finish,
        budgetRange,
        pinCode,
        contact: contact || user.email || '',
        notes,
      });
      setSubmittedRef(refId);
      toast('Custom quotation request submitted.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save quote request.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl pb-10 border-b border-[#E8E4DF]">
          <h1 className="font-display font-extrabold text-[32px] sm:text-[46px] leading-[1.04] tracking-[-0.02em] text-[#1A1A1A]">
            Made to fit your space.
          </h1>
          <p className="text-[15px] text-[#5C5550] mt-3 leading-relaxed">
            Share dimensions in millimetres, timber preference, and hardware orientation. We save your request in Firestore with a tracked reference number for workshop quotation.
          </p>
        </div>

        <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6">
            {submittedRef ? (
              <div className="p-8 rounded-2xl bg-[#F7F5F2] space-y-4">
                <CheckCircle2 className="w-10 h-10 text-[#2D5A36]" />
                <h2 className="font-display font-extrabold text-2xl">Quote request saved</h2>
                <p className="text-[14px] text-[#5C5550]">
                  Reference <strong className="text-[#1A1A1A] tabular-nums">{submittedRef}</strong> is now visible in your account. You will see our staff reply and expiring quote there once reviewed.
                </p>
                <div className="flex gap-3 pt-2">
                  <Link to="/account" className="px-5 py-2.5 rounded-full bg-[#1A1A1A] text-white text-[13px] font-medium">
                    Track in account
                  </Link>
                  <button type="button" onClick={() => setSubmittedRef(null)} className="text-[13px] font-semibold underline underline-offset-4">
                    Submit another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <label className="space-y-1 text-[13px] block">
                  <span className="text-[#5C5550] block">Item type</span>
                  <select value={itemType} onChange={(e) => setItemType(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF] bg-white">
                    <option>Made-to-size Door</option>
                    <option>Fitted Wardrobe</option>
                    <option>Modular Kitchen</option>
                    <option>Full Room Package</option>
                  </select>
                </label>

                <div className="grid grid-cols-3 gap-3 text-[13px]">
                  <label className="space-y-1">
                    <span className="text-[#5C5550] block">Width (mm)</span>
                    <input value={widthMm} onChange={(e) => setWidthMm(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E8E4DF] tabular-nums" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#5C5550] block">Height (mm)</span>
                    <input value={heightMm} onChange={(e) => setHeightMm(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E8E4DF] tabular-nums" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#5C5550] block">Depth/Thick (mm)</span>
                    <input value={thicknessMm} onChange={(e) => setThicknessMm(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E8E4DF] tabular-nums" />
                  </label>
                </div>

                {itemType.toLowerCase().includes('door') && (
                  <div className="grid grid-cols-2 gap-3 text-[13px]">
                    <label className="space-y-1">
                      <span className="text-[#5C5550] block">Hinge side</span>
                      <select value={hingeSide} onChange={(e) => setHingeSide(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E8E4DF] bg-white">
                        <option value="left">Left hinge</option>
                        <option value="right">Right hinge</option>
                        <option value="double">Double leaf</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-[#5C5550] block">Swing direction</span>
                      <select value={swingDirection} onChange={(e) => setSwingDirection(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E8E4DF] bg-white">
                        <option value="inward">Inward swing</option>
                        <option value="outward">Outward swing</option>
                      </select>
                    </label>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-[13px]">
                  <label className="space-y-1">
                    <span className="text-[#5C5550] block">Material</span>
                    <input value={material} onChange={(e) => setMaterial(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E8E4DF]" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#5C5550] block">Finish</span>
                    <input value={finish} onChange={(e) => setFinish(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E8E4DF]" />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[13px]">
                  <label className="space-y-1">
                    <span className="text-[#5C5550] block">Budget range</span>
                    <select value={budgetRange} onChange={(e) => setBudgetRange(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E8E4DF] bg-white">
                      <option>₹25,000 – ₹40,000</option>
                      <option>₹40,000 – ₹80,000</option>
                      <option>₹80,000 – ₹1,50,000</option>
                      <option>₹1,50,000+</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#5C5550] block">PIN code *</span>
                    <input required maxLength={6} inputMode="numeric" value={pinCode} onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))} placeholder="560038" className="w-full px-3 py-2.5 rounded-lg border border-[#E8E4DF] tabular-nums" />
                  </label>
                </div>

                <label className="space-y-1 text-[13px] block">
                  <span className="text-[#5C5550] block">Preferred contact (email or phone)</span>
                  <input required value={contact} onChange={(e) => setContact(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
                </label>

                <label className="space-y-1 text-[13px] block">
                  <span className="text-[#5C5550] block">Project notes</span>
                  <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Describe existing frame, floor slope, or reference style..." className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
                </label>

                {error && <p className="text-[13px] text-red-700">{error}</p>}

                <button type="submit" disabled={saving} className="w-full h-12 rounded-full bg-[#1A1A1A] text-white text-[14px] font-semibold hover:bg-neutral-800 transition-colors">
                  {saving ? 'Submitting...' : user ? 'Submit quotation request' : 'Sign in to submit quote'}
                </button>
                <p className="text-[12px] text-[#8E8780]">
                  Private reference photo uploads are omitted on the Starter Tier until Cloud Storage rules are enabled.
                </p>
              </form>
            )}
          </div>

          {/* 3 Custom Project Examples */}
          <div className="lg:col-span-6 space-y-6">
            <h2 className="text-[16px] font-semibold text-[#1A1A1A]">Recent commission examples</h2>
            <div className="space-y-6">
              {CUSTOM_PROJECT_EXAMPLES.map((ex) => (
                <article key={ex.id} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pb-6 border-b border-[#E8E4DF]">
                  <img src={ex.imageUrl} alt={ex.title} className="sm:col-span-5 aspect-[4/3] rounded-xl object-cover bg-[#F7F5F2]" />
                  <div className="sm:col-span-7 space-y-1.5">
                    <p className="text-[11px] uppercase tracking-[0.08em] text-[#774424]">{ex.location}</p>
                    <h3 className="font-semibold text-[16px] text-[#1A1A1A]">{ex.title}</h3>
                    <p className="text-[12px] text-[#5C5550] tabular-nums">{ex.dimensions} · {ex.indicativeBudget}</p>
                    <p className="text-[13px] text-[#5C5550] leading-relaxed">{ex.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

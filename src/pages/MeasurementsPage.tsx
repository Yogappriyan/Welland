import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitMeasurementRequest } from '../services/firestoreService';
import { createRefId, isValidPinCode } from '../utils/format';

export const MeasurementsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, toast } = useStore();

  const [pinCode, setPinCode] = useState('');
  const [addressSummary, setAddressSummary] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('Morning (10:30 AM – 1:00 PM)');
  const [scope, setScope] = useState('Entrance door & main bedroom wardrobe');
  const [contact, setContact] = useState(user?.email || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refId, setRefId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) {
      navigate('/login?returnTo=/measurements');
      return;
    }
    if (!isValidPinCode(pinCode)) {
      setError('Enter a valid 6-digit Indian PIN code.');
      return;
    }
    setSaving(true);
    try {
      const id = createRefId('MS');
      await submitMeasurementRequest({
        measurementId: id,
        pinCode,
        addressSummary,
        preferredDate,
        preferredSlot,
        scope,
        contact: contact || user.email || '',
      });
      setRefId(id);
      toast('Measurement appointment requested.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save request.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        <h1 className="font-display font-extrabold text-[30px] sm:text-[40px] text-[#1A1A1A]">
          Book a measurement
        </h1>
        <p className="text-[15px] text-[#5C5550] mt-2 leading-relaxed">
          Request an on-site visit for door openings, wall-to-wall wardrobes, or modular kitchens. Appointments remain marked <strong>requested</strong> until staff confirm the slot.
        </p>

        {refId ? (
          <div className="mt-8 p-8 rounded-2xl bg-[#F7F5F2] space-y-4">
            <CheckCircle2 className="w-10 h-10 text-[#2D5A36]" />
            <h2 className="font-display font-extrabold text-2xl">Appointment requested</h2>
            <p className="text-[14px] text-[#5C5550]">
              Reference <strong className="text-[#1A1A1A] tabular-nums">{refId}</strong> is saved under your account.
            </p>
            <Link to="/account" className="inline-block px-5 py-2.5 rounded-full bg-[#1A1A1A] text-white text-[13px] font-medium">
              View in account
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4 text-[13px]">
            <label className="space-y-1 block">
              <span className="text-[#5C5550] block">Scope of visit</span>
              <input required value={scope} onChange={(e) => setScope(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 block">
                <span className="text-[#5C5550] block">Preferred date</span>
                <input required type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#5C5550] block">Preferred slot</span>
                <select value={preferredSlot} onChange={(e) => setPreferredSlot(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF] bg-white">
                  <option>Morning (10:30 AM – 1:00 PM)</option>
                  <option>Afternoon (2:00 PM – 5:00 PM)</option>
                  <option>Evening (5:00 PM – 7:00 PM)</option>
                </select>
              </label>
            </div>
            <label className="space-y-1 block">
              <span className="text-[#5C5550] block">Site address</span>
              <textarea required rows={2} value={addressSummary} onChange={(e) => setAddressSummary(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 block">
                <span className="text-[#5C5550] block">PIN code *</span>
                <input required maxLength={6} inputMode="numeric" value={pinCode} onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))} placeholder="560038" className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF] tabular-nums" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#5C5550] block">Phone or email</span>
                <input required value={contact} onChange={(e) => setContact(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
              </label>
            </div>
            {error && <p className="text-red-700">{error}</p>}
            <button type="submit" disabled={saving} className="w-full h-12 rounded-full bg-[#1A1A1A] text-white text-[14px] font-semibold">
              {saving ? 'Saving...' : user ? 'Request measurement visit' : 'Sign in to request visit'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

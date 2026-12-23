import React from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDimensions, formatINR } from '../utils/format';

export const ComparePage: React.FC = () => {
  const { compareIds, products, toggleCompare, clearCompare } = useStore();
  const items = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#E8E4DF]">
          <div>
            <h1 className="font-display font-extrabold text-[30px] sm:text-[40px] text-[#1A1A1A]">
              Compare pieces
            </h1>
            <p className="text-[14px] text-[#5C5550] mt-1">Compare up to three items side by side on dimensions, materials and pricing.</p>
          </div>
          {items.length > 0 && (
            <button type="button" onClick={clearCompare} className="text-[13px] font-semibold underline underline-offset-4 text-[#5C5550]">
              Clear all
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="text-[16px] font-medium">No pieces selected for comparison yet.</p>
            <Link to="/shop" className="inline-block px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium">
              Browse furniture
            </Link>
          </div>
        ) : (
          <div className="pt-8 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-[14px]">
              <thead>
                <tr>
                  <th className="w-40 text-left py-4 pr-4 align-bottom text-[12px] font-medium text-[#5C5550]">Specification</th>
                  {items.map((p) => (
                    <th key={p.id} className="text-left p-4 align-top w-1/3">
                      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F7F5F2] mb-3">
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => toggleCompare(p.id)}
                          aria-label={`Remove ${p.name}`}
                          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <Link to={`/product/${p.slug}`} className="font-semibold text-[#1A1A1A] hover:text-[#774424]">
                        {p.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E4DF]">
                <tr>
                  <td className="py-3.5 pr-4 text-[#5C5550]">Price</td>
                  {items.map((p) => <td key={p.id} className="p-3.5 font-semibold tabular-nums">{formatINR(p.pricePaise)}</td>)}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-[#5C5550]">Dimensions (cm)</td>
                  {items.map((p) => <td key={p.id} className="p-3.5 tabular-nums">{formatDimensions(p.dimensions, 'cm')}</td>)}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-[#5C5550]">Dimensions (in)</td>
                  {items.map((p) => <td key={p.id} className="p-3.5 tabular-nums">{formatDimensions(p.dimensions, 'in')}</td>)}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-[#5C5550]">Material</td>
                  {items.map((p) => <td key={p.id} className="p-3.5">{p.primaryMaterial}</td>)}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-[#5C5550]">Finish</td>
                  {items.map((p) => <td key={p.id} className="p-3.5">{p.primaryFinish}</td>)}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-[#5C5550]">Storage</td>
                  {items.map((p) => <td key={p.id} className="p-3.5 capitalize">{p.storageType || 'None'}</td>)}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-[#5C5550]">Lead time</td>
                  {items.map((p) => <td key={p.id} className="p-3.5 tabular-nums">~{p.leadTimeDays} days</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

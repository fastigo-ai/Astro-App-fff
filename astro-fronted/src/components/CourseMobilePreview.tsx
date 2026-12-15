'use client';

import React, { useState } from 'react';
import { Smartphone, Star, CheckCircle2, Lock, ShieldCheck, Clock } from 'lucide-react';

interface TierPreview {
  id?: string;
  name: string;
  tagline?: string;
  badge?: string;
  durationDays?: number;
  durationMonths?: number;
  originalPrice: number;
  calculatedPrice: number;
  gstPercent?: number;
  gstInclusive?: boolean;
  platformFee?: number;
  featuresText?: string;
  features?: string[];
}

interface Props {
  title: string;
  subtitle: string;
  overview?: string;
  category?: string;
  highlights: string[];
  gstPercent: number;
  gstInclusive: boolean;
  platformFee: number;
  tiers: TierPreview[];
}

export default function CourseMobilePreview({
  title,
  subtitle,
  overview,
  category,
  highlights,
  gstPercent,
  gstInclusive,
  platformFee,
  tiers,
}: Props) {
  const [previewTab, setPreviewTab] = useState<'details' | 'breakup'>('details');
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);

  const activeTier = tiers[selectedTierIdx] || tiers[0] || {
    name: title || 'Standard Plan',
    durationDays: 180,
    originalPrice: 4499,
    calculatedPrice: 2499,
  };

  const basePrice = Number(activeTier.calculatedPrice) || 0;
  const origPrice = Number(activeTier.originalPrice) || basePrice;
  const discount = Math.max(0, origPrice - basePrice);
  const effGst = Number(activeTier.gstPercent ?? gstPercent ?? 0);
  const effInclusive = activeTier.gstInclusive ?? gstInclusive ?? true;
  const effPlatformFee = Number(activeTier.platformFee ?? platformFee ?? 0);
  const gstAmount =
    effGst > 0
      ? effInclusive
        ? Math.round(basePrice - basePrice / (1 + effGst / 100))
        : Math.round((basePrice * effGst) / 100)
      : 0;
  const totalPayable = effInclusive ? basePrice + effPlatformFee : basePrice + gstAmount + effPlatformFee;
  const daysLabel = activeTier.durationDays
    ? `${activeTier.durationDays} Days`
    : `${(activeTier.durationMonths || 6) * 30} Days`;

  return (
    <div className="bg-slate-900 rounded-[34px] p-3 shadow-2xl border-4 border-slate-800 max-w-sm mx-auto sticky top-6">
      <div className="bg-white rounded-[26px] overflow-hidden flex flex-col min-h-[540px]">
        {/* Top Bar */}
        <div className="bg-gradient-to-r from-rose-700 to-amber-600 px-4 py-2.5 text-white flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-bold">
            <Smartphone className="w-3.5 h-3.5" />
            <span>LIVE APP PREVIEW</span>
          </div>
          <div className="flex gap-1 bg-black/20 p-0.5 rounded-full">
            <button
              type="button"
              onClick={() => setPreviewTab('details')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition ${
                previewTab === 'details' ? 'bg-white text-rose-700' : 'text-white/80'
              }`}
            >
              Course Details
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab('breakup')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition ${
                previewTab === 'breakup' ? 'bg-white text-rose-700' : 'text-white/80'
              }`}
            >
              Bill Breakup
            </button>
          </div>
        </div>

        {/* Phone Body */}
        <div className="p-4 bg-[#FAF9F6] flex-1 overflow-y-auto max-h-[510px] space-y-3">
          {previewTab === 'details' ? (
            <>
              <div className="bg-gradient-to-br from-rose-800 to-rose-600 rounded-2xl p-4 text-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase bg-white/20 px-2 py-0.5 rounded-full">
                    {category || 'Vedic Program'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-400 text-slate-900 px-2 py-0.5 rounded-full">
                    <Star className="w-3 h-3 fill-slate-900" /> 4.9
                  </span>
                </div>
                <h3 className="text-base font-extrabold leading-snug">
                  {title || 'Untitled Course Title'}
                </h3>
                <p className="text-xs text-rose-100">
                  {subtitle || 'Course subtitle appears here'}
                </p>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-rose-100">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{tiers.length} Day-Plans Available • Starting ₹{totalPayable}</span>
                </div>
              </div>

              {highlights.filter(Boolean).length > 0 && (
                <div className="bg-white rounded-2xl p-3.5 border border-slate-200 space-y-2">
                  <div className="text-xs font-extrabold text-slate-900">What You Will Get</div>
                  {highlights.filter(Boolean).map((h, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              )}

              {overview && (
                <div className="bg-white rounded-2xl p-3.5 border border-slate-200">
                  <div className="text-xs font-extrabold text-slate-900 mb-1">Program Overview</div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{overview}</p>
                </div>
              )}

              <div className="bg-white rounded-2xl p-3.5 border border-slate-200 space-y-2">
                <div className="text-xs font-extrabold text-slate-900">Available Day Plans</div>
                <div className="flex flex-wrap gap-1.5">
                  {tiers.map((t, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setSelectedTierIdx(i);
                        setPreviewTab('breakup');
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-left"
                    >
                      <div className="text-[11px] font-bold text-rose-800">{t.name || `Plan ${i + 1}`}</div>
                      <div className="text-[10px] text-slate-600">
                        {t.durationDays || (t.durationMonths || 1) * 30} Days • ₹{t.calculatedPrice}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Select Plan Pills */}
              <div className="flex flex-wrap gap-1.5">
                {tiers.map((t, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedTierIdx(idx)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      selectedTierIdx === idx
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {t.durationDays || (t.durationMonths || 1) * 30}d • {t.name || `Plan ${idx + 1}`}
                  </button>
                ))}
              </div>

              {/* Checkout Summary Card */}
              <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">{activeTier.name} Package</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">⏱ {daysLabel} Full Access</div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-black text-emerald-600">₹{totalPayable}</div>
                    {discount > 0 && (
                      <div className="text-[10px] text-slate-400 line-through">₹{origPrice}</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Detailed Bill Summary */}
              <div className="bg-white rounded-2xl p-3.5 border border-slate-200 space-y-2">
                <div className="text-xs font-extrabold text-slate-900 border-b border-slate-100 pb-1.5">
                  Detailed Bill Summary
                </div>
                <div className="flex justify-between text-[11px] text-slate-600">
                  <span>Program Package Fee</span>
                  <span className="font-semibold text-slate-900">₹{origPrice}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[11px] text-emerald-600 font-semibold">
                    <span>Special Discount</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-[11px] text-slate-600">
                  <span>Platform &amp; Gateway Fee</span>
                  <span className={effPlatformFee === 0 ? 'text-emerald-600 font-semibold' : 'font-semibold text-slate-900'}>
                    {effPlatformFee > 0 ? `+₹${effPlatformFee}` : 'FREE (₹0)'}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-600">
                  <span>GST ({effGst}%)</span>
                  <span className="font-semibold text-slate-900">
                    {effGst > 0 ? (effInclusive ? `Included (₹${gstAmount})` : `+₹${gstAmount}`) : '₹0 (Exempt)'}
                  </span>
                </div>
                <div className="flex justify-between text-xs font-black text-slate-900 border-t border-slate-100 pt-2">
                  <span>Total Amount Payable</span>
                  <span className="text-emerald-600">₹{totalPayable}</span>
                </div>
              </div>

              <div className="bg-[#0C2340] text-white rounded-xl py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-bold">
                <Lock className="w-3.5 h-3.5" />
                <span>Pay ₹{totalPayable} via Razorpay</span>
              </div>
              <div className="flex items-center justify-center gap-1 text-[10px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Secured by Razorpay • 256-Bit SSL</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

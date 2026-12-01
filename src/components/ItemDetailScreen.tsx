import { useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Flame,
  GraduationCap,
  Heart,
  Landmark,
  BookOpen,
  Building2,
  Share2,
  ShieldCheck,
  Star,
  TrendingDown,
} from 'lucide-react';
import type { ListingRow } from '../lib/supabase';
import {
  CAMPUS_ZONES,
  formatRelativeTime,
  getDepartmentForListing,
  getExtraForListing,
  type StudentProfile,
} from '../data/campusData';
import { SafeImage } from './SafeImage';

interface ItemDetailScreenProps {
  listing: ListingRow;
  profile: StudentProfile;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onBack: () => void;
  onReserveTrade: (listing: ListingRow, selectedZone: string) => void;
}

export function ItemDetailScreen({
  listing,
  profile,
  isFavorite,
  onToggleFavorite,
  onBack,
  onReserveTrade,
}: ItemDetailScreenProps) {
  const extra = getExtraForListing(listing);
  const dept = getDepartmentForListing(listing);
  const idStr = String(listing.id);
  const [selectedZone, setSelectedZone] = useState<string>(
    listing.campus_zone || '7호관 로비',
  );
  const [shareToast, setShareToast] = useState(false);

  const discountPct = Math.max(
    15,
    Math.min(
      80,
      Math.round(((extra.originalPrice - listing.price_krw) / extra.originalPrice) * 100),
    ),
  );

  const detailZones = CAMPUS_ZONES.slice(0, 3);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${listing.title} - ₩${listing.price_krw.toLocaleString()}`).catch(() => {});
    }
    setShareToast(true);
    window.setTimeout(() => setShareToast(false), 2400);
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-28 lg:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-slate-800 hover:bg-slate-100 transition-colors"
              aria-label="뒤로 가기"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-bold text-slate-900 truncate">물품 상세</h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="공유하기"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-800 font-bold text-xs flex items-center justify-center border border-indigo-200">
              {profile.name.slice(0, 2)}
            </div>
          </div>
        </div>
      </header>

      {shareToast && (
        <div className="max-w-5xl mx-auto px-4 pt-3">
          <div className="rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-medium">
            인하공전 마켓 물품 정보가 클립보드에 복사되었습니다.
          </div>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 pt-4 sm:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Hero Photo + Escrow Guarantee */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden bg-slate-200 border border-slate-200/70 shadow-xs">
              <SafeImage
                src={listing.image_url}
                alt={listing.title}
                fallbackTitle={listing.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#4F46E5] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm">
                <GraduationCap className="w-3.5 h-3.5" />
                인하공전 학생 직거래
              </span>
              <span className="absolute bottom-3.5 right-3.5 px-2.5 py-1 rounded-full bg-slate-900/70 backdrop-blur-xs text-white text-[11px] font-bold font-mono-num">
                1 / 1
              </span>
            </div>

            {/* Escrow Guarantee Box */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">인하 안전결제 보증</span>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    자동보호
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  물건을 현장에서 확인 후 &lsquo;구매확정&rsquo;을 누를 때까지 결제 대금이
                  안전하게 보관됩니다. 노쇼 시 즉시 100% 환불됩니다.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Seller, Title, Description, Safe Zone Selector */}
          <div className="lg:col-span-6 space-y-4">
            {/* Seller Info Card */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-700 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {listing.seller_name.slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-extrabold text-slate-900 truncate">
                      {listing.seller_name}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  </div>
                  <p className="mt-0.5 text-[11px] font-bold text-[#4F46E5] bg-[#EEF0FF] px-2 py-0.5 rounded-md inline-block">
                    {dept} 23학번 인증
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200/70 text-xs font-extrabold text-amber-700 tabular-nums">
                  A+ ({extra.mannerScore}/4.5)
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                </span>
                <p className="text-[11px] text-slate-400 mt-1">거래 매너 최상위 5%</p>
              </div>
            </div>

            {/* Main Info Card */}
            <div className="rounded-3xl bg-white border border-slate-200/80 p-5 space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[11px] font-bold">
                    {listing.urgency_badge || 'A급'}
                  </span>
                  <span className="text-xs font-semibold text-indigo-600">{listing.category}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                  {listing.title}
                </h2>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                  <span>등록 {formatRelativeTime(listing.created_at)}</span>
                  <span aria-hidden="true">·</span>
                  <span>조회 {extra.views}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-[#FF5A36] fill-[#FF5A36]" />
                    {extra.favorites + (isFavorite ? 1 : 0)}
                  </span>
                </div>
              </div>

              {/* Urgency Banner */}
              <div className="rounded-xl bg-[#FFF3EF] px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-[#E84A27]">
                <Flame className="w-4 h-4 shrink-0" />
                <span>
                  개강 필수 준비물! 현재 {extra.inquiries}명의 학우가 실시간 문의 중입니다
                </span>
              </div>

              {/* Price */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-2xl font-extrabold text-slate-900 font-mono-num">
                  ₩{Number(listing.price_krw || 0).toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF3EF] text-[#E84A27] text-xs font-bold tabular-nums">
                  <TrendingDown className="w-3.5 h-3.5" />
                  정가 대비 {discountPct}% 절약 (신품 ₩{extra.originalPrice.toLocaleString()})
                </span>
              </div>

              {/* Description */}
              <div className="rounded-2xl bg-[#F4F5FA] p-4 text-sm text-slate-700 leading-relaxed">
                {extra.description}
              </div>

              {/* Safe Zone Selector */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#4F46E5]" />
                    인하공전 안심 직거래 구역 선택
                  </h3>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    노쇼 예방 존
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {detailZones.map((zone, idx) => {
                    const isSelected = selectedZone.includes(zone.name) || selectedZone === zone.name;
                    const Icon = idx === 0 ? Landmark : idx === 1 ? BookOpen : Building2;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => setSelectedZone(zone.name)}
                        className={`text-left p-3.5 rounded-2xl border transition-all ${
                          isSelected
                            ? 'border-[#4F46E5] bg-[#F4F5FF] ring-1 ring-[#4F46E5]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                            <Icon
                              className={`w-3.5 h-3.5 ${
                                isSelected ? 'text-[#4F46E5]' : 'text-slate-500'
                              }`}
                            />
                            {zone.name}
                          </span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-[#4F46E5]" />}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                          {zone.subtitle}
                        </p>
                        <span
                          className={`mt-2 inline-block text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            isSelected
                              ? 'bg-[#4F46E5] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {zone.tag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Desktop Inline CTA */}
              <div className="hidden lg:flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(idStr)}
                  className="min-h-[52px] px-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center gap-2 text-sm font-bold text-slate-700"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      isFavorite ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-slate-500'
                    }`}
                  />
                  <span className="tabular-nums">{extra.favorites + (isFavorite ? 1 : 0)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onReserveTrade(listing, selectedZone)}
                  className="flex-1 min-h-[52px] px-6 rounded-2xl bg-[#FF5A36] hover:bg-[#EB4B27] text-white font-bold text-base shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition-colors"
                >
                  <CalendarCheck className="w-5 h-5" />
                  공강 안전거래 예약하기
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleFavorite(idStr)}
            className="min-w-[44px] min-h-[48px] px-2 flex flex-col items-center justify-center text-slate-600"
            aria-label="관심 등록"
          >
            <Heart
              className={`w-5 h-5 ${
                isFavorite ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-slate-500'
              }`}
            />
            <span className="text-[11px] font-bold tabular-nums mt-0.5">
              {extra.favorites + (isFavorite ? 1 : 0)}
            </span>
          </button>

          <div className="min-w-[92px]">
            <p className="text-[11px] text-slate-500 font-medium">직거래 희망가</p>
            <p className="text-base font-extrabold text-slate-900 font-mono-num">
              ₩{Number(listing.price_krw || 0).toLocaleString()}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onReserveTrade(listing, selectedZone)}
            className="flex-1 min-h-[48px] px-4 rounded-2xl bg-[#FF5A36] hover:bg-[#EB4B27] active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-orange-500/20 flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
          >
            <CalendarCheck className="w-4 h-4 shrink-0" />
            공강 안전거래 예약하기
          </button>
        </div>
      </div>
    </div>
  );
}

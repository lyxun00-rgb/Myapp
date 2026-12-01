import { useState } from 'react';
import {
  Award,
  Bell,
  Check,
  ChevronRight,
  Compass,
  Edit3,
  GraduationCap,
  Heart,
  MessageSquare,
  PackageCheck,
  Settings,
  ShieldCheck,
  Star,
  Timer,
  Trophy,
  Coffee,
} from 'lucide-react';
import type { ListingRow } from '../lib/supabase';
import {
  formatRelativeTime,
  INITIAL_REVIEWS,
  type StudentProfile,
} from '../data/campusData';
import { SafeImage } from './SafeImage';

interface MyInhaScreenProps {
  profile: StudentProfile;
  listings: ListingRow[];
  favoriteIds: Set<string>;
  onSelectListing: (listing: ListingRow) => void;
  onOpenOnboarding: () => void;
  onUpdateProfile: (next: StudentProfile) => void;
}

export function MyInhaScreen({
  profile,
  listings,
  favoriteIds,
  onSelectListing,
  onOpenOnboarding,
  onUpdateProfile,
}: MyInhaScreenProps) {
  const [activeTab, setActiveTab] = useState<'selling' | 'buying' | 'favorites'>('selling');
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [reviewSort, setReviewSort] = useState<'latest' | 'rating'>('latest');

  const mySellingItems = listings.filter(
    (item) =>
      item.seller_name.includes(profile.name) ||
      item.seller_name.includes('박서연') ||
      item.id === 'seed-2' ||
      item.id === 'seed-6',
  );

  const myFavoriteItems = listings.filter((item) => favoriteIds.has(String(item.id)));
  const myPurchasedItems = listings.slice(0, 2);

  const displayedItems =
    activeTab === 'selling'
      ? mySellingItems
      : activeTab === 'favorites'
        ? myFavoriteItems
        : myPurchasedItems;

  const mannerPct = Math.min(100, Math.round((profile.mannerScore / 4.5) * 100));

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-24 lg:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div>
            <h1 className="text-base font-extrabold text-[#4F46E5] leading-tight">재학생 프로필</h1>
            <p className="text-[11px] text-slate-500">인하공전 캠퍼스 마켓</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
              aria-label="알림"
            >
              <Bell className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsEditingName((prev) => !prev)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
              aria-label="프로필 설정"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column: Profile + Manner GPA */}
          <div className="lg:col-span-5 space-y-4">
            {/* Student Profile Card */}
            <div className="rounded-3xl bg-white border border-slate-200/80 p-5 space-y-4 shadow-2xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4F46E5] to-indigo-700 text-white font-extrabold text-xl flex items-center justify-center shrink-0">
                    {profile.name.slice(0, 2)}
                    <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#4F46E5] border-2 border-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                    </span>
                  </div>
                  <div className="min-w-0">
                    {isEditingName ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          className="w-28 h-8 px-2 rounded-lg border border-indigo-300 text-sm font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateProfile({ ...profile, name: nameInput.trim() || profile.name });
                            setIsEditingName(false);
                          }}
                          className="h-8 px-2.5 rounded-lg bg-[#4F46E5] text-white text-xs font-bold"
                        >
                          저장
                        </button>
                      </div>
                    ) : (
                      <h2 className="text-lg font-extrabold text-slate-900 truncate">
                        {profile.name} 학우{' '}
                        <span className="text-sm font-semibold text-slate-500">
                          ({profile.department})
                        </span>
                      </h2>
                    )}

                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF0FF] text-[#4F46E5] text-[11px] font-bold">
                        <GraduationCap className="w-3.5 h-3.5" />
                        [공식인증] {profile.admissionYear} 재학생 (@itc.ac.kr 인증 완료)
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF3EF] text-[#E84A27] text-[11px] font-bold">
                        <Trophy className="w-3.5 h-3.5" />
                        클린 거래 마스터 (거래 24회 무사고)
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditingName((prev) => !prev)}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 shrink-0"
                  aria-label="이름 수정"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl bg-[#F4F5FA] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600 truncate">
                  <Compass className="w-4 h-4 text-[#4F46E5] shrink-0" />
                  주 거래 구역: {profile.preferredZone} · 도서관 앞
                </span>
                <span className="font-bold text-emerald-700 whitespace-nowrap shrink-0">
                  대면거래 선호
                </span>
              </div>
            </div>

            {/* Manner Credit Score Card */}
            <div className="rounded-3xl bg-white border border-slate-200/80 p-5 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#4F46E5]">
                  <Award className="w-4 h-4" />
                  나의 인하 매너학점
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-[11px] font-bold">
                  상위 3% 명예 장학생 등급
                </span>
              </div>

              <div className="flex items-end justify-between gap-2">
                <div className="font-mono-num">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {profile.mannerScore.toFixed(2)}
                  </span>
                  <span className="text-base font-bold text-slate-400 ml-1">/ 4.50</span>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200/80 text-xs font-extrabold text-amber-700">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  A+ 우수학우
                </span>
              </div>

              {/* Scale Meter */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 font-mono-num">
                  <span>F</span>
                  <span>C</span>
                  <span>B</span>
                  <span>A</span>
                  <span className="text-[#4F46E5]">A+ (4.5)</span>
                </div>
                <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-visible">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-indigo-500 to-emerald-500"
                    style={{ width: `${mannerPct}%` }}
                  />
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-white border-[3px] border-[#4F46E5] shadow-sm"
                    style={{ left: `${mannerPct}%` }}
                  />
                </div>
              </div>

              {/* Manner Keywords */}
              <div className="pt-2 space-y-2">
                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" />
                  동문들이 남긴 실시간 매너 키워드
                </p>
                <div className="space-y-1.5">
                  {[
                    { icon: Timer, label: '공강 시간 약속을 칼같이 지켜요', count: 32 },
                    { icon: PackageCheck, label: '실습 교재 상태가 강의용으로 최고예요', count: 21 },
                    { icon: MessageSquare, label: '3분 이내 친절하고 빠른 답변', count: 19 },
                    { icon: Coffee, label: '시원한 음료수와 함께 매너거래', count: 8 },
                  ].map((kw) => {
                    const Icon = kw.icon;
                    return (
                      <div
                        key={kw.label}
                        className="rounded-xl bg-[#F6F7FB] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                          <Icon className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
                          {kw.label}
                        </span>
                        <span className="font-bold text-[#4F46E5] font-mono-num">{kw.count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Tabs, My Listings, Reviews */}
          <div className="lg:col-span-7 space-y-4">
            {/* Segmented Activity Tabs */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-1.5 grid grid-cols-3 gap-1">
              {[
                { id: 'selling' as const, label: '판매내역', count: mySellingItems.length },
                { id: 'buying' as const, label: '구매내역', count: myPurchasedItems.length },
                { id: 'favorites' as const, label: '관심목록', count: myFavoriteItems.length },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#EEF0FF] text-[#4F46E5]'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[11px] font-mono-num ${
                        active ? 'bg-[#4F46E5] text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Items Grid */}
            <div className="rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {activeTab === 'selling'
                    ? '현재 판매 중인 교재 및 물품'
                    : activeTab === 'favorites'
                      ? '찜한 캠퍼스 물품'
                      : '최근 안전결제 구매 물품'}
                </h3>
                <span className="text-xs font-semibold text-[#4F46E5] inline-flex items-center">
                  전체보기 <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>

              {displayedItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  <Heart className="w-6 h-6 text-slate-300 mx-auto mb-2" />
                  해당 내역에 등록된 물품이 아직 없습니다.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {displayedItems.map((item) => (
                    <button
                      key={String(item.id)}
                      type="button"
                      onClick={() => onSelectListing(item)}
                      className="text-left rounded-2xl border border-slate-200/80 overflow-hidden hover:border-indigo-300 transition-colors bg-white"
                    >
                      <div className="relative aspect-[4/3] bg-slate-100">
                        <SafeImage
                          src={item.image_url}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold">
                          {item.urgency_badge}
                        </span>
                      </div>
                      <div className="p-3">
                        <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                        <p className="text-sm font-extrabold text-[#FF5A36] font-mono-num mt-0.5">
                          {Number(item.price_krw).toLocaleString()}원
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1 truncate">
                          {item.campus_zone} · {formatRelativeTime(item.created_at)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Alumni Reviews */}
            <div className="rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">
                  동문 거래 후기 <span className="text-[#4F46E5] font-mono-num">24</span>
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setReviewSort((prev) => (prev === 'latest' ? 'rating' : 'latest'))
                  }
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  {reviewSort === 'latest' ? '최신순' : '평점순'}
                </button>
              </div>

              <div className="space-y-2.5">
                {INITIAL_REVIEWS.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl bg-[#F8F9FC] border border-slate-100 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200/80 text-[11px] font-semibold text-slate-600">
                        {rev.locationTag}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {rev.comment}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span className="font-semibold text-indigo-700">{rev.reviewerInfo}</span>
                      <span>{rev.timeAgo}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Verification Link */}
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="w-full rounded-2xl bg-[#EEF0FF] hover:bg-indigo-100/80 border border-indigo-200/70 p-4 flex items-center justify-between gap-3 text-left transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-[#4F46E5] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-[#3730A3]">
                    인하공전 학생 인증 100% 보장
                  </p>
                  <p className="text-[11px] text-slate-500">
                    학사행정 시스템과 연동된 안전거래 네트워크 (@itc.ac.kr 재인증)
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#4F46E5] shrink-0" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Heart,
  MapPin,
  MessageCircle,
  Search,
  Shield,
  SlidersHorizontal,
  Zap,
  Clock,
  Building2,
} from 'lucide-react';
import type { ListingRow } from '../lib/supabase';
import {
  CAMPUS_ZONES,
  CATEGORIES,
  DEPARTMENTS,
  formatRelativeTime,
  getDepartmentForListing,
  getExtraForListing,
  type StudentProfile,
} from '../data/campusData';
import { SafeImage } from './SafeImage';

interface HomeMarketplaceScreenProps {
  listings: ListingRow[];
  isLoading: boolean;
  mode: 'home' | 'department';
  profile: StudentProfile;
  favoriteIds: Set<string>;
  onToggleFavorite: (id: string) => void;
  onSelectListing: (listing: ListingRow) => void;
  onOpenSafeZoneModal: () => void;
  onOpenMyProfile: () => void;
  onOpenEnroll: () => void;
  realtimeBannerText: string | null;
}

export function HomeMarketplaceScreen({
  listings,
  isLoading,
  mode,
  profile,
  favoriteIds,
  onToggleFavorite,
  onSelectListing,
  onOpenSafeZoneModal,
  onOpenMyProfile,
  onOpenEnroll,
  realtimeBannerText,
}: HomeMarketplaceScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [selectedZone, setSelectedZone] = useState<string>('캠퍼스 전체');
  const [zoneMenuOpen, setZoneMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityDept, setPriorityDept] = useState<string>(profile.department || '항공기계과');
  const [deptPriorityEnabled, setDeptPriorityEnabled] = useState<boolean>(mode === 'department');
  const [sortBy, setSortBy] = useState<'latest' | 'fast' | 'price'>('latest');
  const [showNotificationToast, setShowNotificationToast] = useState(false);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = listings.filter((item) => {
      if (selectedCategory !== '전체' && item.category !== selectedCategory) {
        return false;
      }
      if (
        selectedZone !== '캠퍼스 전체' &&
        !item.campus_zone.toLowerCase().includes(selectedZone.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const dept = getDepartmentForListing(item).toLowerCase();
        const hit =
          item.title.toLowerCase().includes(q) ||
          item.seller_name.toLowerCase().includes(q) ||
          item.campus_zone.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          dept.includes(q);
        if (!hit) return false;
      }
      if (mode === 'department' && deptPriorityEnabled) {
        // In Department Feed mode, show matching major items first (or all if none match)
        return true;
      }
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (deptPriorityEnabled || mode === 'department') {
        const aMatch = getDepartmentForListing(a) === priorityDept ? 1 : 0;
        const bMatch = getDepartmentForListing(b) === priorityDept ? 1 : 0;
        if (aMatch !== bMatch) return bMatch - aMatch;
      }
      if (sortBy === 'price') {
        return a.price_krw - b.price_krw;
      }
      if (sortBy === 'fast') {
        const aFast = a.urgency_badge.includes('급') ? 1 : 0;
        const bFast = b.urgency_badge.includes('급') ? 1 : 0;
        if (aFast !== bFast) return bFast - aFast;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return sorted;
  }, [
    listings,
    selectedCategory,
    selectedZone,
    searchQuery,
    mode,
    deptPriorityEnabled,
    priorityDept,
    sortBy,
  ]);

  const latestItem = listings[0];
  const liveTickerMessage =
    realtimeBannerText ||
    (latestItem
      ? `실시간: 방금 ${latestItem.campus_zone}에서 ${latestItem.seller_name}님이 '${latestItem.title}'을(를) 등록했어요`
      : "실시간: 방금 7호관 로비에서 컴퓨터정보과 학우가 '공학용 계산기' 직거래를 완료했어요");

  return (
    <div className="pb-24 lg:pb-10">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Row 1: App Title (mobile) + Notifications/Profile */}
          <div className="h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base font-extrabold text-[#4F46E5] tracking-tight whitespace-nowrap">
                {mode === 'department' ? '인하공전 학과피드' : '인하공전 마켓'}
              </span>
              <span className="hidden sm:inline-block text-xs text-slate-400">·</span>
              <span className="hidden sm:inline-block text-xs font-medium text-slate-500 truncate">
                {profile.department} 인증됨
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowNotificationToast((prev) => !prev)}
                className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="알림 보기"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#FF5A36]" />
              </button>
              <button
                type="button"
                onClick={onOpenMyProfile}
                className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-800 font-bold text-xs flex items-center justify-center border border-indigo-200 hover:ring-2 hover:ring-indigo-300 transition-all"
                aria-label="내 프로필"
              >
                {profile.name.slice(0, 2)}
              </button>
            </div>
          </div>

          {/* Row 2: Campus Zone Dropdown + Search/Filter */}
          <div className="pb-3 flex items-center justify-between gap-2 relative">
            <div className="relative">
              <button
                type="button"
                onClick={() => setZoneMenuOpen((prev) => !prev)}
                className="min-h-[40px] inline-flex items-center gap-1.5 text-lg font-extrabold text-slate-900 hover:text-[#4F46E5] transition-colors whitespace-nowrap"
              >
                <span>
                  {selectedZone === '캠퍼스 전체' ? '인하공전 캠퍼스 전체' : selectedZone}
                </span>
                <ChevronDown className="w-4 h-4 text-slate-600" />
              </button>

              {zoneMenuOpen && (
                <div className="absolute left-0 top-11 z-40 w-60 rounded-2xl bg-white border border-slate-200 shadow-xl p-1.5">
                  {['캠퍼스 전체', ...CAMPUS_ZONES.map((z) => z.name)].map((zoneName) => (
                    <button
                      key={zoneName}
                      type="button"
                      onClick={() => {
                        setSelectedZone(zoneName);
                        setZoneMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                        selectedZone === zoneName
                          ? 'bg-[#EEF0FF] text-[#4F46E5]'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {zoneName === '캠퍼스 전체' ? '인하공전 캠퍼스 전체' : zoneName}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-colors ${
                  searchOpen
                    ? 'bg-indigo-50 text-[#4F46E5]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                aria-label="물품 검색"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setSortBy((prev) =>
                    prev === 'latest' ? 'fast' : prev === 'fast' ? 'price' : 'latest',
                  )
                }
                className="min-h-[44px] px-2.5 flex items-center gap-1 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
                aria-label="정렬 변경"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {sortBy === 'latest' ? '최신순' : sortBy === 'fast' ? '빠른 직거래순' : '낮은 가격순'}
                </span>
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="pb-3">
              <div className="flex items-center gap-2 px-3.5 h-11 rounded-xl bg-[#F4F5FA] border border-slate-200/80">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="전공책, 계산기, 제도용품, 학과명 검색..."
                  className="w-full bg-transparent text-sm text-slate-900 focus:outline-none"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 whitespace-nowrap"
                  >
                    지우기
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {showNotificationToast && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-3">
          <div className="rounded-2xl bg-slate-900 text-white px-4 py-3 text-xs flex items-center justify-between gap-3">
            <span>
              <strong>공강 거래 알림:</strong> 7호관 로비 직거래 예약(오늘 12:20)이 예정되어 있습니다.
            </span>
            <button
              type="button"
              onClick={() => setShowNotificationToast(false)}
              className="text-slate-300 hover:text-white font-semibold whitespace-nowrap"
            >
              확인
            </button>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-3 space-y-4">
        {/* Live Realtime Ticker */}
        <div className="rounded-xl bg-[#EFF0FF] px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#3730A3] overflow-hidden">
          <Zap className="w-4 h-4 text-[#4F46E5] shrink-0 fill-[#4F46E5]" />
          <p className="font-semibold truncate">{liveTickerMessage}</p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white border border-slate-200/80 text-slate-700 hover:border-slate-300'
                }`}
              >
                {cat.icon && <span aria-hidden="true">{cat.icon}</span>}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Department Priority & Sort Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDeptPriorityEnabled((prev) => !prev)}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                deptPriorityEnabled
                  ? 'bg-[#EEF0FF] text-[#4F46E5] border border-indigo-200'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              내 학과 우선보기:
            </button>
            <select
              value={priorityDept}
              onChange={(e) => {
                setPriorityDept(e.target.value);
                setDeptPriorityEnabled(true);
              }}
              aria-label="우선 보기 학과 선택"
              className="h-9 px-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-indigo-700 focus:outline-none focus:border-indigo-500"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              setSortBy((prev) =>
                prev === 'latest' ? 'fast' : prev === 'fast' ? 'price' : 'latest',
              )
            }
            className="text-xs font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap"
          >
            {sortBy === 'latest' ? '최신 등록순' : sortBy === 'fast' ? '빠른 직거래순' : '낮은 가격순'}
          </button>
        </div>

        {/* Department Highlight Banner when on Department Feed tab */}
        {mode === 'department' && (
          <div className="rounded-2xl bg-gradient-to-r from-[#4F46E5] to-indigo-600 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-indigo-100">학과별 전공교재 · 실습용품 맞춤 큐레이션</p>
              <h2 className="text-base sm:text-lg font-extrabold mt-0.5">
                {priorityDept} 학우들이 지금 가장 많이 찾는 물품
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenEnroll}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FF5A36] hover:bg-[#EB4B27] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              + 우리 학과 물품 올리기
            </button>
          </div>
        )}

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="rounded-2xl bg-white border border-slate-100 overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-slate-200" />
                <div className="p-3.5 space-y-2.5">
                  <div className="h-3 w-16 bg-slate-200 rounded" />
                  <div className="h-4 w-full bg-slate-200 rounded" />
                  <div className="h-5 w-24 bg-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200/70 p-10 text-center space-y-3">
            <p className="text-base font-bold text-slate-900">조건에 맞는 물품이 아직 없습니다</p>
            <p className="text-xs text-slate-500">
              다른 카테고리나 캠퍼스 구역을 선택하거나, 첫 물품을 직접 등록해 보세요.
            </p>
            <div className="pt-2 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('전체');
                  setSelectedZone('캠퍼스 전체');
                  setSearchQuery('');
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
              >
                필터 초기화
              </button>
              <button
                type="button"
                onClick={onOpenEnroll}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FF5A36] text-white text-xs font-bold hover:bg-[#EB4B27]"
              >
                물품 등록하기
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredListings.map((item) => {
              const idStr = String(item.id);
              const isFav = favoriteIds.has(idStr);
              const extra = getExtraForListing(item);
              const deptLabel = getDepartmentForListing(item);
              const relTime = formatRelativeTime(item.created_at);

              return (
                <article
                  key={idStr}
                  className="group rounded-2xl bg-white border border-slate-200/70 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onSelectListing(item)}
                      className="w-full h-full block text-left focus:outline-none"
                    >
                      <SafeImage
                        src={item.image_url}
                        alt={item.title}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </button>

                    {/* Urgency / Condition Badge */}
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-bold">
                      {item.urgency_badge || 'A급'}
                    </span>

                    {/* Favorite Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(idStr);
                      }}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-slate-900/45 backdrop-blur-xs text-white flex items-center justify-center hover:bg-slate-900/70 transition-colors"
                      aria-label={isFav ? '관심 목록에서 제거' : '관심 목록에 추가'}
                    >
                      <Heart
                        className={`w-4 h-4 ${isFav ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-white'}`}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectListing(item)}
                    className="p-3 sm:p-3.5 text-left flex-1 flex flex-col justify-between gap-2 focus:outline-none"
                  >
                    <div>
                      <span className="inline-block text-[11px] font-bold text-[#4F46E5] bg-[#EEF0FF] px-2 py-0.5 rounded-md">
                        {deptLabel}
                      </span>
                      <h3 className="mt-1.5 text-[13px] sm:text-sm font-semibold text-slate-900 line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-base font-extrabold text-slate-900 font-mono-num">
                        ₩{Number(item.price_krw || 0).toLocaleString()}
                      </p>

                      {extra.inquiries >= 3 && (
                        <p className="mt-1 inline-block text-[11px] font-bold text-[#E84A27] bg-[#FFF2EE] px-1.5 py-0.5 rounded">
                          {extra.inquiries}명이 문의 중
                        </p>
                      )}
                    </div>

                    <div className="pt-1 border-t border-slate-100 space-y-1">
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate">
                        {item.campus_zone.includes('로비') ? (
                          <Building2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        ) : item.campus_zone.includes('실습') ? (
                          <Clock className="w-3 h-3 text-rose-500 shrink-0" />
                        ) : (
                          <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                        )}
                        <span className="truncate">
                          {item.campus_zone} · {relTime}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-2 text-slate-500 tabular-nums">
                          <span className="inline-flex items-center gap-0.5">
                            <Heart className="w-3 h-3 text-[#FF5A36] fill-[#FF5A36]" />
                            {extra.favorites + (isFav ? 1 : 0)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5">
                            <MessageCircle className="w-3 h-3 text-slate-400" />
                            {extra.inquiries}
                          </span>
                        </div>
                        <span className="font-bold text-emerald-600 whitespace-nowrap">
                          {extra.statusTag}
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        )}

        {/* Campus Safe Trade Zone Banner */}
        <div className="rounded-2xl bg-[#EEF0FF] border border-indigo-100 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white text-[#4F46E5] flex items-center justify-center shrink-0 shadow-2xs">
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900">인하공전 안심 직거래 존</h3>
              <p className="text-xs text-slate-600 truncate">
                학생회관 1층 / 7호관 로비 CCTV 완비
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSafeZoneModal}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-[#4F46E5] hover:bg-indigo-50 transition-colors whitespace-nowrap shrink-0"
          >
            위치보기
          </button>
        </div>
      </div>
    </div>
  );
}

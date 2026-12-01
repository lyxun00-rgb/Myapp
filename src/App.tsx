import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Home,
  MessageCircle,
  Plus,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  fetchListings,
  insertListing,
  subscribeToListings,
  type ListingRow,
  type NewListingInput,
} from './lib/supabase';
import {
  INITIAL_CHAT_THREADS,
  SEED_LISTINGS,
  type ChatThread,
  type ScreenRoute,
  type StudentProfile,
} from './data/campusData';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeMarketplaceScreen } from './components/HomeMarketplaceScreen';
import { ItemDetailScreen } from './components/ItemDetailScreen';
import { EnrollScreen } from './components/EnrollScreen';
import { ChatScreen } from './components/ChatScreen';
import { MyInhaScreen } from './components/MyInhaScreen';
import { SafeZoneModal } from './components/SafeZoneModal';

const STORAGE_PROFILE_KEY = 'inhatc_student_profile_v1';
const STORAGE_LOCAL_LISTINGS_KEY = 'inhatc_local_listings_v1';
const STORAGE_FAVORITES_KEY = 'inhatc_favorites_v1';

const DEFAULT_PROFILE: StudentProfile = {
  name: '박서연',
  studentId: '20241829',
  email: '20241829@itc.ac.kr',
  department: '항공운항과',
  admissionYear: '23학번',
  mannerScore: 4.38,
  verified: false,
  preferredZone: '7호관 로비',
};

function mergeListings(remote: ListingRow[], localExtras: ListingRow[]): ListingRow[] {
  const seen = new Set<string>();
  const combined: ListingRow[] = [];

  for (const item of [...remote, ...localExtras]) {
    const key = String(item.id);
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(item);
    }
  }

  return combined.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (saved) return JSON.parse(saved) as StudentProfile;
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROFILE;
  });

  const [screen, setScreen] = useState<ScreenRoute>(() =>
    profile.verified ? 'home' : 'onboarding',
  );
  const [previousScreen, setPreviousScreen] = useState<ScreenRoute>('home');

  const [listings, setListings] = useState<ListingRow[]>(SEED_LISTINGS);
  const [isLoadingListings, setIsLoadingListings] = useState<boolean>(true);
  const [selectedListing, setSelectedListing] = useState<ListingRow | null>(null);
  const [realtimeBannerText, setRealtimeBannerText] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FAVORITES_KEY);
      if (saved) return new Set(JSON.parse(saved) as string[]);
    } catch {
      // ignore
    }
    return new Set(['seed-2', 'seed-4']);
  });

  const [chatThreads, setChatThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_CHAT_THREADS[0].id);

  const [safeZoneModalOpen, setSafeZoneModalOpen] = useState<boolean>(false);
  const [safeZoneHighlight, setSafeZoneHighlight] = useState<string | undefined>(undefined);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  // Load initial listings from Supabase + subscribe to Realtime changes
  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      setIsLoadingListings(true);
      let localSaved: ListingRow[] = [];
      try {
        const raw = localStorage.getItem(STORAGE_LOCAL_LISTINGS_KEY);
        if (raw) localSaved = JSON.parse(raw) as ListingRow[];
      } catch {
        localSaved = [];
      }

      const res = await fetchListings();
      if (!active) return;

      if (!res.error) {
        if (res.data.length > 0) {
          setListings(mergeListings(res.data, localSaved));
        } else {
          setListings(mergeListings(localSaved, SEED_LISTINGS));
        }
      } else {
        // Fallback cleanly to local + seed listings if Supabase anon RLS blocks SELECT
        setListings(mergeListings(localSaved, SEED_LISTINGS));
      }
      setIsLoadingListings(false);
    };

    loadInitial();

    const channel = subscribeToListings({
      onInsert: (newRow) => {
        setListings((prev) => {
          const exists = prev.some((item) => String(item.id) === String(newRow.id));
          if (exists) return prev;
          return [newRow, ...prev];
        });
        setRealtimeBannerText(
          `실시간: 방금 ${newRow.campus_zone}에서 ${newRow.seller_name}님이 '${newRow.title}'을(를) 등록했어요`,
        );
      },
      onUpdate: (updatedRow) => {
        setListings((prev) =>
          prev.map((item) =>
            String(item.id) === String(updatedRow.id) ? updatedRow : item,
          ),
        );
      },
      onDelete: (deletedId) => {
        setListings((prev) =>
          prev.filter((item) => String(item.id) !== String(deletedId)),
        );
      },
    });

    return () => {
      active = false;
      channel.unsubscribe();
    };
  }, []);

  const handleCompleteOnboarding = (nextProfile: StudentProfile) => {
    setProfile(nextProfile);
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(nextProfile));
    } catch {
      // ignore
    }
    setScreen('home');
    showToast(`${nextProfile.name} 학우님(@itc.ac.kr) 학생 인증이 완료되었습니다.`);
  };

  const handleUpdateProfile = (nextProfile: StudentProfile) => {
    setProfile(nextProfile);
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(nextProfile));
    } catch {
      // ignore
    }
    showToast('프로필 정보가 업데이트되었습니다.');
  };

  const handleToggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(STORAGE_FAVORITES_KEY, JSON.stringify(Array.from(next)));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleOpenDetail = (listing: ListingRow) => {
    setPreviousScreen(screen === 'detail' ? 'home' : screen);
    setSelectedListing(listing);
    setScreen('detail');
  };

  const handleCreateListing = async (
    input: NewListingInput,
  ): Promise<{ ok: boolean; message?: string }> => {
    const res = await insertListing(input);

    if (res.data) {
      const inserted = res.data;
      setListings((prev) => {
        const exists = prev.some((item) => String(item.id) === String(inserted.id));
        return exists ? prev : [inserted, ...prev];
      });
      setRealtimeBannerText(
        `실시간: 방금 ${inserted.campus_zone}에서 ${inserted.seller_name}님이 '${inserted.title}'을(를) 등록했어요`,
      );
      setScreen('home');
      showToast('새 물품이 Supabase 실시간 마켓에 등록되었습니다!');
      return { ok: true };
    }

    // Graceful handling if Supabase RLS restricts anon INSERT (e.g. 42501)
    const fallbackRow: ListingRow = {
      id: `local-${Date.now()}`,
      ...input,
      created_at: new Date().toISOString(),
    };

    try {
      const existingRaw = localStorage.getItem(STORAGE_LOCAL_LISTINGS_KEY);
      const existing = existingRaw ? (JSON.parse(existingRaw) as ListingRow[]) : [];
      localStorage.setItem(
        STORAGE_LOCAL_LISTINGS_KEY,
        JSON.stringify([fallbackRow, ...existing]),
      );
    } catch {
      // ignore
    }

    setListings((prev) => [fallbackRow, ...prev]);
    setRealtimeBannerText(
      `실시간: 방금 ${fallbackRow.campus_zone}에서 ${fallbackRow.seller_name}님이 '${fallbackRow.title}'을(를) 등록했어요`,
    );
    setScreen('home');

    if (res.permissionDenied) {
      showToast(
        '피드에 즉시 등록되었습니다. (Supabase 테이블 anon INSERT 권한 허용 시 클라우드 DB에도 자동 저장됩니다)',
      );
    } else {
      showToast('피드에 새 물품이 등록되었습니다.');
    }
    return { ok: true };
  };

  const handleReserveTrade = (listing: ListingRow, chosenZone: string) => {
    const existing = chatThreads.find((t) => String(t.listingId) === String(listing.id));
    if (existing) {
      setActiveThreadId(existing.id);
      setPreviousScreen('detail');
      setScreen('chat');
      return;
    }

    const newThread: ChatThread = {
      id: `thread-${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      listingPrice: listing.price_krw,
      listingImage: listing.image_url,
      listingBadge: listing.urgency_badge || 'A급',
      partnerName: listing.seller_name,
      partnerMajor: listing.category,
      partnerResponseRate: `응답률 99% · ${chosenZone} 선호`,
      campusZone: chosenZone,
      matchedSlot: '오늘(화) 12:15 ~ 12:45',
      matchedDetail: '판매자 2교시 후 / 내 3교시 전',
      appointmentConfirmed: false,
      appointmentTime: '미확정',
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'me',
          text: `안녕하세요! '${listing.title}' 공강 안전거래 예약 요청드립니다. ${chosenZone}에서 직거래 가능하실까요?`,
          time: new Date().toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }),
          read: true,
        },
      ],
    };

    setChatThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setPreviousScreen('detail');
    setScreen('chat');
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const nowTime = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'me',
                  text,
                  time: nowTime,
                  read: true,
                },
              ],
            }
          : t,
      ),
    );
  };

  const handleConfirmAppointment = (
    threadId: string,
    timeLabel?: string,
    zoneLabel?: string,
  ) => {
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              appointmentConfirmed: true,
              appointmentTime: timeLabel || t.matchedSlot,
              campusZone: zoneLabel || t.campusZone,
            }
          : t,
      ),
    );
    showToast('공강 직거래 약속과 인하 페이 에스크로가 확정되었습니다.');
  };

  if (screen === 'onboarding') {
    return (
      <OnboardingScreen
        profile={profile}
        onComplete={handleCompleteOnboarding}
        onSkipToMarket={() => setScreen('home')}
      />
    );
  }

  const showPrimaryNav =
    screen === 'home' || screen === 'department' || screen === 'my' || screen === 'chat';

  return (
    <div className="min-h-screen bg-[#F6F7FB] flex">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-slate-200/80 z-40">
        <div className="p-5 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="text-left group"
          >
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white font-extrabold text-xs flex items-center justify-center">
                ITC
              </div>
              <div>
                <span className="block text-base font-extrabold text-slate-900 tracking-tight group-hover:text-[#4F46E5] transition-colors">
                  인하공전 마켓
                </span>
                <span className="block text-[11px] text-slate-500">InhaTC Campus Market</span>
              </div>
            </div>
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {[
            { id: 'home' as const, label: '홈 마켓플레이스', icon: Home },
            { id: 'department' as const, label: '학과별 피드', icon: BookOpen },
            { id: 'chat' as const, label: '공강 매칭 채팅', icon: MessageCircle, badge: chatThreads.length },
            { id: 'my' as const, label: '내 정보 · 매너학점', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`w-full min-h-[46px] px-3.5 rounded-2xl text-sm font-bold flex items-center justify-between transition-colors ${
                  active
                    ? 'bg-[#EEF0FF] text-[#4F46E5]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FF5A36] text-white text-[11px] font-bold font-mono-num">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                setPreviousScreen(screen);
                setScreen('enroll');
              }}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[#FF5A36] hover:bg-[#EB4B27] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition-colors"
            >
              <Plus className="w-5 h-5" />
              물품 등록하기
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <div className="rounded-2xl bg-[#F6F7FB] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-900 truncate">
                {profile.name} 학우
              </span>
              <span className="text-[11px] font-bold text-[#4F46E5] font-mono-num">
                {profile.mannerScore.toFixed(2)}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              {profile.department} · {profile.admissionYear}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScreen('onboarding')}
            className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900 inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            @itc.ac.kr 학생 인증 보기
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 min-w-0">
        {(screen === 'home' || screen === 'department') && (
          <HomeMarketplaceScreen
            listings={listings}
            isLoading={isLoadingListings}
            mode={screen === 'department' ? 'department' : 'home'}
            profile={profile}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onSelectListing={handleOpenDetail}
            onOpenSafeZoneModal={() => {
              setSafeZoneHighlight(undefined);
              setSafeZoneModalOpen(true);
            }}
            onOpenMyProfile={() => setScreen('my')}
            onOpenEnroll={() => {
              setPreviousScreen(screen);
              setScreen('enroll');
            }}
            realtimeBannerText={realtimeBannerText}
          />
        )}

        {screen === 'detail' && selectedListing && (
          <ItemDetailScreen
            listing={selectedListing}
            profile={profile}
            isFavorite={favoriteIds.has(String(selectedListing.id))}
            onToggleFavorite={handleToggleFavorite}
            onBack={() => setScreen(previousScreen === 'detail' ? 'home' : previousScreen)}
            onReserveTrade={handleReserveTrade}
          />
        )}

        {screen === 'enroll' && (
          <EnrollScreen
            profile={profile}
            onClose={() => setScreen(previousScreen === 'enroll' ? 'home' : previousScreen)}
            onSubmitListing={handleCreateListing}
          />
        )}

        {screen === 'chat' && (
          <ChatScreen
            threads={chatThreads}
            activeThreadId={activeThreadId}
            onSelectThread={setActiveThreadId}
            onSendMessage={handleSendMessage}
            onConfirmAppointment={handleConfirmAppointment}
            onBack={() => setScreen('home')}
            onOpenSafeZoneModal={(zoneName) => {
              setSafeZoneHighlight(zoneName);
              setSafeZoneModalOpen(true);
            }}
          />
        )}

        {screen === 'my' && (
          <MyInhaScreen
            profile={profile}
            listings={listings}
            favoriteIds={favoriteIds}
            onSelectListing={handleOpenDetail}
            onOpenOnboarding={() => setScreen('onboarding')}
            onUpdateProfile={handleUpdateProfile}
          />
        )}
      </div>

      {/* Mobile Fixed Bottom Navigation Bar */}
      {showPrimaryNav && (
        <nav
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80"
          aria-label="하단 내비게이션"
        >
          <div className="max-w-lg mx-auto px-2 h-16 grid grid-cols-5 items-center">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 ${
                screen === 'home' ? 'text-[#4F46E5]' : 'text-slate-500'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[10px] font-bold">홈</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('department')}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 ${
                screen === 'department' ? 'text-[#4F46E5]' : 'text-slate-500'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              <span className="text-[10px] font-bold">학과피드</span>
            </button>

            <div className="flex flex-col items-center justify-center -mt-3">
              <button
                type="button"
                onClick={() => {
                  setPreviousScreen(screen);
                  setScreen('enroll');
                }}
                className="w-12 h-11 rounded-2xl bg-[#FF5A36] hover:bg-[#EB4B27] active:scale-95 text-white flex items-center justify-center shadow-lg shadow-orange-500/30 transition-all"
                aria-label="물품 등록"
              >
                <Plus className="w-6 h-6" strokeWidth={2.5} />
              </button>
              <span className="text-[10px] font-bold text-[#FF5A36] mt-0.5">등록</span>
            </div>

            <button
              type="button"
              onClick={() => setScreen('chat')}
              className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 ${
                screen === 'chat' ? 'text-[#4F46E5]' : 'text-slate-500'
              }`}
            >
              <div className="relative">
                <MessageCircle className="w-5 h-5" />
                <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[#FF5A36]" />
              </div>
              <span className="text-[10px] font-bold">채팅</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('my')}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 ${
                screen === 'my' ? 'text-[#4F46E5]' : 'text-slate-500'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-[10px] font-bold">내 정보</span>
            </button>
          </div>
        </nav>
      )}

      {/* Safe Zone Modal */}
      <SafeZoneModal
        isOpen={safeZoneModalOpen}
        onClose={() => setSafeZoneModalOpen(false)}
        highlightedZoneName={safeZoneHighlight}
      />

      {/* Global Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-2rem)] rounded-2xl bg-slate-900 text-white px-4 py-3 text-xs font-semibold shadow-xl flex items-center justify-between gap-3"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-300 hover:text-white shrink-0"
          >
            닫기
          </button>
        </div>
      )}
    </div>
  );
}

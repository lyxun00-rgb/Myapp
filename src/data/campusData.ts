import type { ListingRow } from '../lib/supabase';

export type ScreenRoute = 'onboarding' | 'home' | 'department' | 'detail' | 'enroll' | 'chat' | 'my';

export interface StudentProfile {
  name: string;
  studentId: string;
  email: string;
  department: string;
  admissionYear: string;
  mannerScore: number;
  verified: boolean;
  preferredZone: string;
}

export interface SafeZoneInfo {
  id: string;
  name: string;
  shortLabel: string;
  subtitle: string;
  tag: string;
  cctv: boolean;
  directions: string;
  hours: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other' | 'system';
  text: string;
  time: string;
  read?: boolean;
}

export interface ChatThread {
  id: string;
  listingId: string | number;
  listingTitle: string;
  listingPrice: number;
  listingImage: string;
  listingBadge: string;
  partnerName: string;
  partnerMajor: string;
  partnerResponseRate: string;
  campusZone: string;
  matchedSlot: string;
  matchedDetail: string;
  appointmentConfirmed: boolean;
  appointmentTime: string;
  messages: ChatMessage[];
}

export interface ReviewItem {
  id: string;
  locationTag: string;
  rating: number;
  comment: string;
  reviewerInfo: string;
  timeAgo: string;
}

export const CATEGORIES = [
  { id: '전체', label: '전체', icon: '' },
  { id: '전공서적', label: '전공서적', icon: '📚' },
  { id: '실습가운/공구', label: '실습가운/공구', icon: '🔧' },
  { id: '노트북/IT', label: '노트북/IT', icon: '💻' },
  { id: '제도/디자인', label: '제도/디자인', icon: '🎨' },
  { id: '항공/실습복', label: '항공/실습복', icon: '✈️' },
  { id: '생활/기타', label: '생활/기타', icon: '🎁' },
] as const;

export const DEPARTMENTS = [
  '컴퓨터정보공학과',
  '항공운항과',
  '항공기계과',
  '항공정비과',
  '기계설계과',
  '전기정보과',
  '실내건축과',
] as const;

export const CAMPUS_ZONES: SafeZoneInfo[] = [
  {
    id: 'zone-7',
    name: '7호관 로비',
    shortLabel: '7호관 1층 로비 (안심 CCTV존)',
    subtitle: '학우 선호 1위 · CCTV 완비',
    tag: '단과대 추천',
    cctv: true,
    directions: '7호관 정문 자동문 진입 후 우측 자판기·엘리베이터 앞 벤치 구역',
    hours: '08:00 ~ 21:00',
  },
  {
    id: 'zone-student',
    name: '학생회관 1층',
    shortLabel: '학생회관 1층 로비',
    subtitle: '학생복지처 앞 · 유동인구 활발',
    tag: '접근성 최고',
    cctv: true,
    directions: '학생회관 1층 GS25 편의점 옆 중앙 라운지 테이블 앞',
    hours: '08:30 ~ 20:30',
  },
  {
    id: 'zone-library',
    name: '도서관 1층 라운지',
    shortLabel: '도서관 입구 벤치',
    subtitle: '조용한 만남 장소 · 야외/라운지형',
    tag: '유동인구 적음',
    cctv: true,
    directions: '종합관 도서관 1층 출입 게이트 우측 스터디 라운지 안내데스크 앞',
    hours: '09:00 ~ 22:00',
  },
  {
    id: 'zone-3',
    name: '3호관 실습실 앞',
    shortLabel: '3호관 실습실 로비',
    subtitle: '항공·기계 실습동 바로 앞',
    tag: '실습생 최적',
    cctv: true,
    directions: '3호관 1층 실습실 안내 게시판 옆 안전거래 거울 앞',
    hours: '08:30 ~ 19:00',
  },
  {
    id: 'zone-backgate',
    name: '인하공전 후문 정류장',
    shortLabel: '후문 버스정류장 앞',
    subtitle: '하교·통학 길 5분 컷 직거래',
    tag: '방과후 추천',
    cctv: true,
    directions: '인하공전 후문 횡단보도 앞 CU 편의점 입구 밝은 조명 구역',
    hours: '상시 운영',
  },
];

export const URGENCY_BADGES = ['S급', 'A+급', 'A급', '특A급', '급매', '새상품'] as const;

export const TIME_SLOTS = [
  '2교시 공강 (11:00~12:00)',
  '점심시간 (12:00~13:00)',
  '오후 공강 (15:00~16:00)',
  '방과후 거래',
] as const;

export const PRESET_ITEM_PHOTOS = [
  {
    label: 'C언어 전공교재',
    url: '/src/assets/images/c_programming_book_1796096484047.jpg',
  },
  {
    label: '미분적분학 교재',
    url: '/src/assets/images/calculus_textbook_1796096483118.jpg',
  },
  {
    label: '공학용 계산기',
    url: '/src/assets/images/scientific_calculator_1796096483120.jpg',
  },
  {
    label: '제도용품 풀세트',
    url: '/src/assets/images/drafting_tools_kit_1796096484253.jpg',
  },
  {
    label: '항공운항 실습 스카프',
    url: '/src/assets/images/flight_attendant_scarf_1796096483119.jpg',
  },
  {
    label: '실습용 유니폼 셔츠',
    url: '/src/assets/images/aviation_uniform_shirt_1796096484360.jpg',
  },
] as const;

export const SEED_LISTINGS: ListingRow[] = [
  {
    id: 'seed-1',
    title: '미분적분학 9판 (필기 전혀 없음)',
    price_krw: 18000,
    category: '전공서적',
    seller_name: '기계설계과 이*준',
    campus_zone: '도서관 1층 라운지',
    urgency_badge: 'A급',
    image_url: '/src/assets/images/calculus_textbook_1796096483118.jpg',
    created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
  },
  {
    id: 'seed-2',
    title: '항공운항과 실습 스카프 & 윙 배지 세트',
    price_krw: 12000,
    category: '항공/실습복',
    seller_name: '박서연 학우',
    campus_zone: '3호관 실습실 앞',
    urgency_badge: 'S급',
    image_url: '/src/assets/images/flight_attendant_scarf_1796096483119.jpg',
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: 'seed-3',
    title: '카시오 공학용 계산기 급매 (fx-570ES)',
    price_krw: 10000,
    category: '노트북/IT',
    seller_name: '전기정보과 최*민',
    campus_zone: '학생회관 1층',
    urgency_badge: 'A+급',
    image_url: '/src/assets/images/scientific_calculator_1796096483120.jpg',
    created_at: new Date(Date.now() - 1000 * 60 * 28).toISOString(),
  },
  {
    id: 'seed-4',
    title: '실내건축과 1학년 1학기 제도용품 풀세트 (스테들러 마커, 삼각자 포함)',
    price_krw: 35000,
    category: '제도/디자인',
    seller_name: '인하건축인',
    campus_zone: '7호관 로비',
    urgency_badge: '특A급',
    image_url: '/src/assets/images/drafting_tools_kit_1796096484253.jpg',
    created_at: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
  },
  {
    id: 'seed-5',
    title: 'C언어 콘서트 개정판 전공교재',
    price_krw: 16000,
    category: '전공서적',
    seller_name: '컴정23 김*우',
    campus_zone: '7호관 로비',
    urgency_badge: 'A+급',
    image_url: '/src/assets/images/c_programming_book_1796096484047.jpg',
    created_at: new Date(Date.now() - 1000 * 60 * 54).toISOString(),
  },
  {
    id: 'seed-6',
    title: '실습용 유니폼 셔츠 세트 (M)',
    price_krw: 25000,
    category: '항공/실습복',
    seller_name: '박서연 학우',
    campus_zone: '도서관 1층 라운지',
    urgency_badge: '급매',
    image_url: '/src/assets/images/aviation_uniform_shirt_1796096484360.jpg',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

export const ITEM_EXTRA_DETAILS: Record<
  string,
  {
    department: string;
    description: string;
    originalPrice: number;
    inquiries: number;
    favorites: number;
    views: number;
    mannerScore: string;
    statusTag: string;
  }
> = {
  '미분적분학 9판 (필기 전혀 없음)': {
    department: '기계설계과',
    description:
      '1학기 동안 책상에 두고 참고용으로만 봐서 필기 흔적이나 밑줄이 전혀 없습니다. 모서리 구김도 없고 가죽 책갈피 같이 드립니다. 도서관 1층 라운지나 공강 시간에 바로 건네드릴 수 있어요.',
    originalPrice: 38000,
    inquiries: 2,
    favorites: 5,
    views: 61,
    mannerScore: '4.35',
    statusTag: '인증완료',
  },
  '항공운항과 실습 스카프 & 윙 배지 세트': {
    department: '항공운항과',
    description:
      '실습 수업 때 예비용으로 보관만 하던 S급 스카프와 윙 배지 세트입니다. 드라이클리닝 완료 상태이고 오염 전혀 없습니다. 3호관 실습실 앞 직거래 환영해요!',
    originalPrice: 28000,
    inquiries: 4,
    favorites: 12,
    views: 118,
    mannerScore: '4.38',
    statusTag: '핫딜',
  },
  '카시오 공학용 계산기 급매 (fx-570ES)': {
    department: '전기정보과',
    description:
      '배터리 방금 새로 교체했고 액정·버튼 모두 정상 작동합니다. 기사/중간고사 대비로 급하게 필요하신 학우분께 학생회관 로비에서 바로 넘겨드릴게요.',
    originalPrice: 26000,
    inquiries: 4,
    favorites: 8,
    views: 92,
    mannerScore: '4.30',
    statusTag: '빠른거래',
  },
  '실내건축과 1학년 1학기 제도용품 풀세트 (스테들러 마커, 삼각자 포함)': {
    department: '실내건축과',
    description:
      '1학기 과제할 때만 조심히 사용해서 상태 매우 깨끗합니다. 스테들러 마커 잉크 90% 이상 남아있고 삼각자 흠집 전혀 없어요! 7호관 사물함이나 학생회관 앞에서 공강 시간 맞춰 직거래 가능합니다. 제도판 휴대용 가방도 같이 챙겨드려요.',
    originalPrice: 89000,
    inquiries: 3,
    favorites: 7,
    views: 84,
    mannerScore: '4.40',
    statusTag: '학부생인증',
  },
  'C언어 콘서트 개정판 전공교재': {
    department: '컴퓨터정보공학과',
    description:
      '1학기 동안 깨끗하게 봤고 필기 흔적 전혀 없습니다! 책 모서리 흠집도 없고 거의 새 책 상태입니다. 7호관 로비나 학생회관 1층에서 바로 직거래 가능해요 :)',
    originalPrice: 30000,
    inquiries: 3,
    favorites: 9,
    views: 73,
    mannerScore: '4.42',
    statusTag: '인증완료',
  },
  '실습용 유니폼 셔츠 세트 (M)': {
    department: '항공운항과',
    description:
      '사이즈 변경으로 한 번 시착만 해본 셔츠+타이 세트입니다. 다림질 완료되어 사물함 보관 중이고 도서관 앞에서 공강 때 바로 전달 가능해요.',
    originalPrice: 52000,
    inquiries: 2,
    favorites: 6,
    views: 58,
    mannerScore: '4.38',
    statusTag: '급처특가',
  },
};

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'thread-1',
    listingId: 'seed-5',
    listingTitle: '항공역학 개론 교재',
    listingPrice: 20000,
    listingImage: '/src/assets/images/c_programming_book_1796096484047.jpg',
    listingBadge: '상태 최상',
    partnerName: '항공정비과 22학번 김*호',
    partnerMajor: '항공정비과',
    partnerResponseRate: '응답률 98% · 직거래 안심스팟 협의',
    campusZone: '7호관 1층 로비',
    matchedSlot: '오늘(화) 12:15 ~ 12:45',
    matchedDetail: '김학우 2교시 후 / 내 3교시 전',
    appointmentConfirmed: true,
    appointmentTime: '오늘 12:20 (약 35분 남음)',
    messages: [
      {
        id: 'm1',
        sender: 'other',
        text: '안녕하세요 학우님! 오늘 항공역학 2교시 실습 끝나고 바로 이동하면 12시 20분쯤 도착할 것 같아요. 7호관 1층 자판기 앞 로비에서 뵐 수 있을까요? 책 상태 실물로 바로 보여드리겠습니다! ✈️',
        time: '11:42',
      },
      {
        id: 'm2',
        sender: 'me',
        text: '네 좋습니다 학우님! 12시 20분 7호관 엘리베이터 앞 벤치에서 기다리고 있을게요. 상태 꼼꼼히 보시고 나서 결제 확정 눌러주시면 됩니다!',
        time: '11:43',
        read: true,
      },
      {
        id: 'm3',
        sender: 'other',
        text: '약속 저장 완료했습니다! 전공 필기 요약노트도 교재 맨 뒤에 끼워 둘게요, 수업 때 도움 되실 거예요 👍',
        time: '11:45',
      },
    ],
  },
  {
    id: 'thread-2',
    listingId: 'seed-4',
    listingTitle: '실내건축과 1학년 1학기 제도용품 풀세트',
    listingPrice: 35000,
    listingImage: '/src/assets/images/drafting_tools_kit_1796096484253.jpg',
    listingBadge: '특A급',
    partnerName: '실내건축과 23학번 인하건축인',
    partnerMajor: '실내건축과',
    partnerResponseRate: '응답률 99% · 7호관 로비 선호',
    campusZone: '7호관 로비',
    matchedSlot: '내일(수) 11:10 ~ 11:50',
    matchedDetail: '2교시 공강 시간 겹침',
    appointmentConfirmed: false,
    appointmentTime: '미확정',
    messages: [
      {
        id: 'm2-1',
        sender: 'other',
        text: '안녕하세요! 제도용품 풀세트 문의 주셔서 감사합니다. 휴대용 가방까지 전부 챙겨서 7호관 로비에서 보여드릴 수 있어요.',
        time: '10:15',
      },
    ],
  },
];

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    locationTag: '도서관 직거래',
    rating: 5,
    comment:
      '“도서관 앞에서 10분 만에 쿨거래했습니다! 책 상태도 너무 좋고 중간고사 팁도 알려주셨어요 ㅎㅎ 다음 학기 전공책도 꼭 거래하고 싶어요!”',
    reviewerInfo: '컴퓨터정보과 24학번 학우',
    timeAgo: '2일 전',
  },
  {
    id: 'rev-2',
    locationTag: '7호관 로비',
    rating: 5,
    comment:
      '“공강 시간에 맞춰 7호관 로비에서 빠르게 거래했어요. 실습복 깨끗하고 매너 너무 좋으세요! 시험 기간 화이팅하세요 :)”',
    reviewerInfo: '항공기계과 23학번 학우',
    timeAgo: '5일 전',
  },
];

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '방금 전';
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return '방금 전';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}일 전`;
}

export function getDepartmentForListing(listing: ListingRow): string {
  const extra = ITEM_EXTRA_DETAILS[listing.title];
  if (extra) return extra.department;
  if (listing.category.includes('항공')) return '항공운항과';
  if (listing.category.includes('제도')) return '실내건축과';
  if (listing.category.includes('노트북') || listing.category.includes('IT')) return '컴퓨터정보공학과';
  if (listing.category.includes('공구')) return '기계설계과';
  return '인하공전 재학생';
}

export function getExtraForListing(listing: ListingRow) {
  return (
    ITEM_EXTRA_DETAILS[listing.title] ?? {
      department: getDepartmentForListing(listing),
      description: `${listing.campus_zone}에서 공강 시간에 맞춰 바로 안전 직거래 가능합니다. 인하공전 재학생 인증 완료된 실물 상품이며, 현장 확인 후 인하 페이 안전결제 확정하실 수 있습니다.`,
      originalPrice: Math.round(listing.price_krw * 1.85),
      inquiries: 2,
      favorites: 4,
      views: 39,
      mannerScore: '4.38',
      statusTag: '인증완료',
    }
  );
}

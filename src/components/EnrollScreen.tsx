import { useState } from 'react';
import {
  Bookmark,
  Camera,
  Check,
  Clock,
  Info,
  Lightbulb,
  Lock,
  MapPin,
  Send,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import {
  CAMPUS_ZONES,
  CATEGORIES,
  DEPARTMENTS,
  PRESET_ITEM_PHOTOS,
  TIME_SLOTS,
  URGENCY_BADGES,
  type StudentProfile,
} from '../data/campusData';
import type { NewListingInput } from '../lib/supabase';
import { SafeImage } from './SafeImage';

interface EnrollScreenProps {
  profile: StudentProfile;
  onClose: () => void;
  onSubmitListing: (input: NewListingInput) => Promise<{ ok: boolean; message?: string }>;
}

const PRICE_GUIDE: Record<string, { range: string; speed: string }> = {
  전공서적: { range: '₩15,000 ~ ₩18,000', speed: '1시간 내 완판했어요!' },
  '실습가운/공구': { range: '₩12,000 ~ ₩22,000', speed: '당일 공강 거래 성사율이 높아요!' },
  '노트북/IT': { range: '₩10,000 ~ ₩45,000', speed: '평균 40분 내 문의가 와요!' },
  '제도/디자인': { range: '₩25,000 ~ ₩40,000', speed: '개강 주간 즉시 예약돼요!' },
  '항공/실습복': { range: '₩12,000 ~ ₩28,000', speed: '신입생 학우들이 많이 찾고 있어요!' },
  '생활/기타': { range: '₩5,000 ~ ₩15,000', speed: '후문·학생회관 직거래가 빨라요!' },
};

export function EnrollScreen({ profile, onClose, onSubmitListing }: EnrollScreenProps) {
  const [photos, setPhotos] = useState<string[]>([PRESET_ITEM_PHOTOS[0].url]);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState<string>(profile.department || '컴퓨터정보공학과');
  const [category, setCategory] = useState<string>('전공서적');
  const [priceInput, setPriceInput] = useState<string>('16000');
  const [allowOffers, setAllowOffers] = useState<boolean>(true);
  const [urgencyBadge, setUrgencyBadge] = useState<string>('A+급');
  const [description, setDescription] = useState<string>('');
  const [selectedSlots, setSelectedSlots] = useState<string[]>([
    TIME_SLOTS[0],
    TIME_SLOTS[1],
  ]);
  const [selectedZone, setSelectedZone] = useState<string>(CAMPUS_ZONES[0].name);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [draftSaved, setDraftSaved] = useState<boolean>(false);

  const selectableCategories = CATEGORIES.filter((c) => c.id !== '전체');
  const guide = PRICE_GUIDE[category] ?? PRICE_GUIDE['전공서적'];

  const toggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files)
      .slice(0, 10 - photos.length)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setPhotos((prev) => [...prev.slice(0, 9), reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const handleAddPresetPhoto = (url: string) => {
    setPhotos((prev) => {
      if (prev.includes(url)) return prev;
      return [url, ...prev].slice(0, 10);
    });
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanTitle = title.trim();
    const cleanPrice = Number(priceInput.replace(/[^\d]/g, ''));

    if (!cleanTitle) {
      setErrorMsg('글 제목을 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(cleanPrice) || cleanPrice <= 0) {
      setErrorMsg('올바른 판매 가격(원)을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    const result = await onSubmitListing({
      title: cleanTitle,
      price_krw: cleanPrice,
      category,
      seller_name: `${profile.name} (${department.replace('학과', '').replace('과', '')})`,
      campus_zone: selectedZone,
      urgency_badge: urgencyBadge,
      image_url: photos[0] || PRESET_ITEM_PHOTOS[0].url,
    });
    setIsSubmitting(false);

    if (!result.ok && result.message) {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-28 lg:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-slate-800 hover:bg-slate-100 transition-colors"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>
            <h1 className="text-base font-extrabold text-slate-900">물품 등록하기</h1>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftSaved(true);
              window.setTimeout(() => setDraftSaved(false), 2200);
            }}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#EEF0FF] text-xs font-bold text-[#4F46E5] hover:bg-indigo-100 transition-colors"
          >
            {draftSaved ? '저장됨' : '임시저장'}
          </button>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto px-4 pt-4 space-y-4">
        {/* Student Verification Banner */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs sm:text-sm font-bold text-slate-900">
                  인하공업전문대학 학생 인증 완료
                </span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                  재학생
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {profile.department} {profile.admissionYear} 거래 안전 보장
              </p>
            </div>
          </div>
          <Lock className="w-4 h-4 text-slate-400 shrink-0" />
        </div>

        {/* Photo Upload Card */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900">물품 사진 등록</span>
            <span className="text-xs font-semibold text-[#4F46E5] tabular-nums">
              실물 사진 {photos.length}장 등록됨
            </span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <label className="w-24 h-24 rounded-2xl border-2 border-dashed border-slate-200 hover:border-[#4F46E5] bg-[#F8F9FC] flex flex-col items-center justify-center gap-1 cursor-pointer shrink-0 transition-colors">
              <Camera className="w-6 h-6 text-[#4F46E5]" />
              <span className="text-[11px] font-bold text-slate-600">사진 추가</span>
              <span className="text-[10px] text-slate-400 font-mono-num">{photos.length} / 10</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {photos.map((photoUrl, idx) => (
              <div
                key={`${photoUrl.slice(0, 32)}-${idx}`}
                className="relative w-24 h-24 rounded-2xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100"
              >
                <SafeImage src={photoUrl} alt={`등록 사진 ${idx + 1}`} className="w-full h-full object-cover" />
                {idx === 0 && (
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#FF5A36] text-white text-[10px] font-bold">
                    대표사진
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(idx)}
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-900"
                  aria-label="사진 삭제"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Quick Campus Sample Photos */}
          <div className="pt-1">
            <p className="text-[11px] text-slate-500 mb-1.5">빠른 테스트용 실물 사진 선택:</p>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {PRESET_ITEM_PHOTOS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleAddPresetPhoto(preset.url)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap border transition-colors ${
                    photos[0] === preset.url
                      ? 'bg-[#EEF0FF] border-indigo-300 text-[#4F46E5]'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Form Column */}
          <div className="lg:col-span-7 space-y-4">
            {/* Title & Category */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="enroll-title" className="text-xs font-bold text-slate-700">
                    글 제목
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono-num">
                    {title.length}/40
                  </span>
                </div>
                <div className="flex items-center h-12 px-3.5 rounded-xl bg-[#F4F5FA] border border-slate-200/80 focus-within:border-[#4F46E5] focus-within:bg-white">
                  <input
                    id="enroll-title"
                    type="text"
                    maxLength={40}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="예: C언어 콘서트 개정판 전공교재"
                    className="w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none"
                  />
                  {title && (
                    <button
                      type="button"
                      onClick={() => setTitle('')}
                      className="text-slate-400 hover:text-slate-700"
                      aria-label="제목 지우기"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  카테고리 & 전공
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    aria-label="전공 학과 선택"
                    className="h-11 px-3 rounded-xl bg-[#EEF0FF] text-xs font-bold text-[#4F46E5] border border-indigo-200/70 focus:outline-none"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>

                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    aria-label="카테고리 선택"
                    className="h-11 px-3 rounded-xl bg-[#F4F5FA] text-xs font-bold text-slate-900 border border-slate-200/80 focus:outline-none focus:border-[#4F46E5]"
                  >
                    {selectableCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Price Compass */}
            <div className="rounded-2xl bg-[#EEF0FF] border border-indigo-100 p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#3730A3]">
                    인하공전 선배들의 시세 나침반
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#FF5A36] text-white text-[10px] font-bold">
                    HOT
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {department.replace('과', '')} 선배들은 이 분류를 평균{' '}
                  <strong className="text-[#D93814] font-mono-num">{guide.range}</strong>에{' '}
                  {guide.speed}
                </p>
              </div>
            </div>

            {/* Price & Urgency Badge */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-4">
              <div>
                <label htmlFor="enroll-price" className="block text-xs font-bold text-slate-700 mb-1.5">
                  판매 가격
                </label>
                <div className="flex items-center h-12 px-4 rounded-xl bg-[#F4F5FA] border border-slate-200/80 focus-within:border-[#4F46E5] focus-within:bg-white">
                  <span className="text-base font-extrabold text-slate-800 mr-2">₩</span>
                  <input
                    id="enroll-price"
                    type="number"
                    min={0}
                    step={500}
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="16000"
                    className="w-full bg-transparent text-base font-extrabold text-slate-900 font-mono-num focus:outline-none"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={allowOffers}
                      onChange={(e) => setAllowOffers(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#4F46E5]"
                    />
                    가격 제안 받기
                  </label>
                  <span className="text-[11px] text-slate-400">합리적인 네고 요청 허용</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span className="block text-xs font-bold text-slate-700 mb-2">
                  물품 상태 / 급매 뱃지
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {URGENCY_BADGES.map((badge) => (
                    <button
                      key={badge}
                      type="button"
                      onClick={() => setUrgencyBadge(badge)}
                      className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold transition-colors ${
                        urgencyBadge === badge
                          ? 'bg-slate-900 text-white'
                          : 'bg-[#F4F5FA] text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {badge}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-5 space-y-4">
            {/* Description */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <label htmlFor="enroll-desc" className="text-xs font-bold text-slate-700">
                  자세한 설명
                </label>
                <span className="text-[11px] text-slate-400 font-mono-num">
                  {description.length}/1000
                </span>
              </div>
              <textarea
                id="enroll-desc"
                rows={4}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="1학기 동안 깨끗하게 봤고 필기 흔적 전혀 없습니다! 7호관 로비나 학생회관 1층에서 바로 직거래 가능해요 :)"
                className="w-full p-3.5 rounded-xl bg-[#F4F5FA] border border-slate-200/80 text-sm text-slate-900 leading-relaxed focus:outline-none focus:bg-white focus:border-[#4F46E5] resize-none"
              />
              <div className="flex items-start gap-1.5 text-[11px] text-slate-400">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>캠퍼스 외 외부 계좌 거래 유도시 이용이 정지될 수 있습니다.</span>
              </div>
            </div>

            {/* Preferred Campus Trade Settings */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#EEF0FF] text-[#4F46E5] flex items-center justify-center">
                    <Send className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                      선호하는 캠퍼스 직거래 설정
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      공강 시간이나 수업 전후를 맞춰보세요
                    </p>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-lg bg-[#EEF0FF] text-[#4F46E5] text-[10px] font-bold whitespace-nowrap">
                  빠른 약속
                </span>
              </div>

              <div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 mb-2">
                  <Clock className="w-3.5 h-3.5" />
                  선호 거래 시간대
                </span>
                <div className="flex flex-wrap gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const active = selectedSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => toggleSlot(slot)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                          active
                            ? 'bg-[#4F46E5] text-white'
                            : 'bg-[#F4F5FA] text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 mb-2">
                  <MapPin className="w-3.5 h-3.5" />
                  선호 캠퍼스 안심 스팟
                </span>
                <div className="flex flex-wrap gap-2">
                  {CAMPUS_ZONES.map((zone) => {
                    const active = selectedZone === zone.name;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => setSelectedZone(zone.name)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                          active
                            ? 'bg-[#4F46E5] text-white'
                            : 'bg-[#F4F5FA] text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        {zone.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            {/* Desktop Submit */}
            <div className="hidden lg:flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDraftSaved(true)}
                className="min-w-[52px] min-h-[52px] rounded-2xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-50"
                aria-label="임시저장"
              >
                <Bookmark className="w-5 h-5" />
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 min-h-[52px] px-6 rounded-2xl bg-[#FF5A36] hover:bg-[#EB4B27] disabled:opacity-60 text-white font-bold text-base shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition-all"
              >
                <Zap className="w-4 h-4 fill-white" />
                {isSubmitting ? '등록 중...' : '인하공전 학우들에게 등록하기'}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Sticky Bottom CTA */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDraftSaved(true)}
              className="min-w-[48px] min-h-[48px] rounded-2xl bg-[#F4F5FA] text-slate-700 flex items-center justify-center"
              aria-label="임시저장"
            >
              <Bookmark className="w-5 h-5" />
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 min-h-[48px] px-4 rounded-2xl bg-[#FF5A36] hover:bg-[#EB4B27] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-orange-500/20 flex items-center justify-center gap-1.5 transition-all"
            >
              <Zap className="w-4 h-4 fill-white" />
              {isSubmitting ? 'Supabase 등록 중...' : '인하공전 학우들에게 등록하기'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

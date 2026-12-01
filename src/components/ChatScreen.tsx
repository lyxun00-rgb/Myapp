import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarClock,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  CreditCard,
  MapPin,
  Mic,
  MoreVertical,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Store,
  Zap,
} from 'lucide-react';
import type { ChatThread } from '../data/campusData';
import { CAMPUS_ZONES } from '../data/campusData';
import { SafeImage } from './SafeImage';

interface ChatScreenProps {
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (threadId: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onConfirmAppointment: (threadId: string, timeLabel?: string, zoneLabel?: string) => void;
  onBack: () => void;
  onOpenSafeZoneModal: (zoneName?: string) => void;
}

export function ChatScreen({
  threads,
  activeThreadId,
  onSelectThread,
  onSendMessage,
  onConfirmAppointment,
  onBack,
  onOpenSafeZoneModal,
}: ChatScreenProps) {
  const [mobileShowList, setMobileShowList] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [editingSchedule, setEditingSchedule] = useState(false);
  const [customTime, setCustomTime] = useState('오늘 12:20 (약 35분 남음)');
  const [customZone, setCustomZone] = useState('7호관 1층 로비 (안심 CCTV존)');
  const [escrowNotice, setEscrowNotice] = useState(false);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = draftText.trim();
    if (!clean || !activeThread) return;
    onSendMessage(activeThread.id, clean);
    setDraftText('');
  };

  if (!activeThread) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        진행 중인 공강 거래 채팅이 없습니다.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-20 lg:pb-0 flex flex-col lg:h-screen">
      <div className="max-w-6xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 lg:overflow-hidden lg:border-x lg:border-slate-200/80 bg-[#F6F7FB]">
        {/* Thread List Sidebar (Desktop visible, Mobile toggleable) */}
        <aside
          className={`lg:col-span-4 bg-white border-r border-slate-200/80 flex flex-col ${
            mobileShowList ? 'block' : 'hidden lg:flex'
          }`}
        >
          <div className="h-14 px-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">캠퍼스 채팅</h2>
            <span className="text-xs font-bold text-[#4F46E5]">{threads.length}건</span>
          </div>
          <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
            {threads.map((thread) => {
              const isSelected = thread.id === activeThread.id;
              const lastMsg = thread.messages[thread.messages.length - 1];
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => {
                    onSelectThread(thread.id);
                    setMobileShowList(false);
                  }}
                  className={`w-full p-4 text-left flex items-center gap-3 transition-colors ${
                    isSelected ? 'bg-[#F0F1FF]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                    <SafeImage
                      src={thread.listingImage}
                      alt={thread.listingTitle}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {thread.partnerName}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono-num shrink-0">
                        {lastMsg?.time || '방금'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#4F46E5] truncate mt-0.5">
                      {thread.listingTitle} · ₩{thread.listingPrice.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {lastMsg?.text || '공강 일정을 맞춰보세요.'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Chat Room */}
        <section
          className={`lg:col-span-8 flex flex-col bg-[#F6F7FB] lg:overflow-hidden ${
            mobileShowList ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Chat Top Header */}
          <header className="sticky top-0 z-20 bg-white border-b border-slate-100 px-3 sm:px-4">
            <div className="h-14 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    if (threads.length > 1 && !mobileShowList) {
                      onBack();
                    } else {
                      onBack();
                    }
                  }}
                  className="min-w-[40px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-800 hover:bg-slate-100"
                  aria-label="뒤로 가기"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="w-9 h-9 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {activeThread.partnerName.slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-extrabold text-slate-900 truncate">
                      {activeThread.partnerName}
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    {activeThread.partnerResponseRate}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileShowList(true)}
                  className="lg:hidden px-2.5 py-1.5 rounded-lg bg-[#F4F5FA] text-[11px] font-bold text-slate-700"
                >
                  목록 ({threads.length})
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSafeZoneModal(activeThread.campusZone)}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#4F46E5] hover:bg-indigo-50"
                  aria-label="안심 직거래 위치"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingSchedule((prev) => !prev)}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
                  aria-label="일정 옵션"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Pinned Item Summary Bar */}
            <div className="py-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <SafeImage
                    src={activeThread.listingImage}
                    alt={activeThread.listingTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {activeThread.listingTitle}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#EEF0FF] text-[#4F46E5] text-[10px] font-bold shrink-0">
                      {activeThread.listingBadge}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-[#FF5A36] font-mono-num">
                    ₩{activeThread.listingPrice.toLocaleString()}
                  </p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-[#FFF2EE] text-[#E84A27] text-[11px] font-bold whitespace-nowrap shrink-0">
                {activeThread.appointmentConfirmed ? '거래 예약중' : '일정 조율중'}
              </span>
            </div>
          </header>

          {/* Scrollable Chat Stream */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {/* Smart Free-Period Schedule Matching Card */}
            <div className="rounded-3xl bg-[#EEF0FF] border border-indigo-200/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4F46E5]">
                  <Calendar className="w-4 h-4" />
                  스마트 공강 스케줄 매칭
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#4F46E5] text-white text-[10px] font-bold">
                  실시간 분석
                </span>
              </div>

              <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                서로 딱 겹치는{' '}
                <span className="text-[#4F46E5] underline decoration-2 underline-offset-4">
                  점심 공강 30분
                </span>
                을 찾았어요!
              </h3>

              <div className="rounded-2xl bg-white p-3.5 space-y-2 border border-indigo-100">
                <div className="flex items-center gap-2 text-xs text-slate-700">
                  <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>
                    <strong className="font-mono-num">{activeThread.matchedSlot}</strong> (
                    {activeThread.matchedDetail})
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-700">
                  <span className="inline-flex items-center gap-2">
                    <Store className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>인하공전 {activeThread.campusZone} 자판기 앞</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#EEF0FF] text-[#4F46E5] text-[10px] font-bold">
                    안심스팟
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onConfirmAppointment(
                    activeThread.id,
                    activeThread.matchedSlot,
                    `${activeThread.campusZone} (안심 CCTV존)`,
                  )
                }
                className="w-full min-h-[46px] px-4 rounded-2xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
              >
                이 시간으로 직거래 약속 잡기
                <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
              </button>
            </div>

            {/* Verified Student Safety Pill */}
            <div className="flex justify-center">
              <div className="px-4 py-2 rounded-2xl bg-white border border-slate-200/80 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1.5 text-center">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  인하공전 재학생 인증 완료 ({activeThread.partnerMajor}). 외부 송금 사기 주의!
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <span className="text-[11px] text-slate-400 font-medium">오늘 캠퍼스 직거래 대화</span>
            </div>

            {/* Chat Bubbles */}
            <div className="space-y-3">
              {activeThread.messages.map((msg) => {
                if (msg.sender === 'me') {
                  return (
                    <div key={msg.id} className="flex justify-end items-end gap-1.5">
                      <div className="text-right text-[10px] text-slate-400 font-mono-num">
                        {msg.read !== false && (
                          <div className="text-[#4F46E5] font-bold">1</div>
                        )}
                        <div>{msg.time}</div>
                      </div>
                      <div className="max-w-[78%] rounded-2xl rounded-br-sm bg-[#4F46E5] text-white px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-xs">
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-bold flex items-center justify-center shrink-0 mt-1">
                      {activeThread.partnerName.slice(0, 2)}
                    </div>
                    <div className="space-y-1 max-w-[78%]">
                      <span className="block text-[11px] font-semibold text-slate-500">
                        {activeThread.partnerName.split(' ').slice(-1)[0]} 학우
                      </span>
                      <div className="flex items-end gap-1.5">
                        <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200/70 px-4 py-3 text-xs sm:text-sm text-slate-800 leading-relaxed shadow-2xs">
                          {msg.text}
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono-num shrink-0">
                          {msg.time}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Confirmed Appointment Card */}
            {activeThread.appointmentConfirmed && (
              <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
                <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-[#4F46E5] to-[#FF5A36]" />
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      공강 직거래 약속이 확정되었습니다
                    </h4>
                  </div>

                  <div className="space-y-1.5 text-xs pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">약속 일시</span>
                      <span className="font-bold text-slate-900 font-mono-num">
                        {activeThread.appointmentTime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">거래 장소</span>
                      <span className="font-bold text-slate-900 inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#FF5A36]" />
                        {activeThread.campusZone}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">결제 수단</span>
                      <span className="font-bold text-[#4F46E5]">
                        인하 페이 에스크로 안전결제
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#FFF4F0] p-3 text-[11px] text-[#D93814] leading-relaxed font-medium">
                    노쇼 방지 보증제 가동 중: 사유 없는 10분 이상 지각 또는 노쇼 시 매너학점이
                    F등급으로 강등되며 거래가 14일간 제한됩니다.
                  </div>

                  {editingSchedule && (
                    <div className="rounded-xl bg-[#F4F5FA] p-3 space-y-2.5 border border-slate-200">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={customTime}
                          onChange={(e) => setCustomTime(e.target.value)}
                          className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
                        />
                        <select
                          value={customZone}
                          onChange={(e) => setCustomZone(e.target.value)}
                          className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
                        >
                          {CAMPUS_ZONES.map((z) => (
                            <option key={z.id} value={z.shortLabel}>
                              {z.shortLabel}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onConfirmAppointment(activeThread.id, customTime, customZone);
                          setEditingSchedule(false);
                        }}
                        className="w-full h-9 rounded-lg bg-[#4F46E5] text-white text-xs font-bold"
                      >
                        변경된 시간/장소 저장
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenSafeZoneModal(activeThread.campusZone)}
                      className="min-h-[42px] px-3 rounded-xl bg-[#EEF0FF] hover:bg-indigo-100 text-[#4F46E5] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Compass className="w-4 h-4" />
                      로비 길안내 뷰
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSchedule((prev) => !prev)}
                      className="min-h-[42px] px-3 rounded-xl bg-[#F4F5FA] hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <CalendarClock className="w-4 h-4" />
                      시간/장소 변경
                    </button>
                  </div>
                </div>
              </div>
            )}

            {escrowNotice && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                인하 페이 에스크로 안전결제 링크가 채팅방에 전송되었습니다.
              </div>
            )}
          </div>

          {/* Bottom Quick Chips & Composer */}
          <div className="bg-white border-t border-slate-200/80 px-3 sm:px-4 py-2.5 space-y-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() =>
                  onSendMessage(
                    activeThread.id,
                    '내 공강 시간표 공유: 화/목 12:00~13:00, 수 11:00~12:00 직거래 가능합니다!',
                  )
                }
                className="min-h-[34px] px-3 py-1 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-[11px] font-bold whitespace-nowrap inline-flex items-center gap-1 shrink-0"
              >
                <Calendar className="w-3.5 h-3.5" />
                내 시간표 전송
              </button>
              <button
                type="button"
                onClick={() => onOpenSafeZoneModal(activeThread.campusZone)}
                className="min-h-[34px] px-3 py-1 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-[11px] font-bold whitespace-nowrap inline-flex items-center gap-1 shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                캠퍼스 안심스팟 추천
              </button>
              <button
                type="button"
                onClick={() => {
                  setEscrowNotice(true);
                  onSendMessage(
                    activeThread.id,
                    `[인하 페이 에스크로] ₩${activeThread.listingPrice.toLocaleString()} 안전결제 요청을 보냈습니다.`,
                  );
                  window.setTimeout(() => setEscrowNotice(false), 3000);
                }}
                className="min-h-[34px] px-3 py-1 rounded-full bg-[#FFF2EE] text-[#E84A27] text-[11px] font-bold whitespace-nowrap inline-flex items-center gap-1 shrink-0"
              >
                <CreditCard className="w-3.5 h-3.5" />
                에스크로 ₩{activeThread.listingPrice.toLocaleString()}
              </button>
            </div>

            <form onSubmit={handleSend} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingSchedule((prev) => !prev)}
                className="w-10 h-10 rounded-full bg-[#F4F5FA] text-slate-600 flex items-center justify-center shrink-0 hover:bg-slate-200"
                aria-label="일정 도구"
              >
                <Plus className="w-5 h-5" />
              </button>

              <div className="flex-1 flex items-center h-11 px-3.5 rounded-full bg-[#F4F5FA] border border-slate-200/80 focus-within:border-[#4F46E5] focus-within:bg-white">
                <input
                  type="text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="메시지를 입력하세요 (예: 7호관 로비 도착했어요)"
                  className="w-full bg-transparent text-xs sm:text-sm text-slate-900 focus:outline-none"
                />
                <Camera className="w-4 h-4 text-slate-400 ml-2 shrink-0" />
                <Mic className="w-4 h-4 text-slate-400 ml-2 shrink-0" />
              </div>

              <button
                type="submit"
                className="w-11 h-11 rounded-full bg-[#4F46E5] hover:bg-indigo-700 text-white flex items-center justify-center shrink-0 transition-colors"
                aria-label="전송"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}

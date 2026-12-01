import { X, ShieldCheck, MapPin, Clock, Video, CheckCircle2 } from 'lucide-react';
import { CAMPUS_ZONES, type SafeZoneInfo } from '../data/campusData';

interface SafeZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  highlightedZoneName?: string;
  onSelectZone?: (zone: SafeZoneInfo) => void;
}

export function SafeZoneModal({
  isOpen,
  onClose,
  highlightedZoneName,
  onSelectZone,
}: SafeZoneModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="인하공전 안심 직거래 존 안내"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">인하공전 안심 직거래 존</h2>
              <p className="text-xs text-slate-500">CCTV 완비 · 교내 유동인구 중심 공식 스팟</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          <div className="rounded-2xl bg-[#EEF0FF] p-4 text-xs text-indigo-900 leading-relaxed">
            인하공업전문대학 캠퍼스 내 지정 안심스팟에서는 24시간 교내 보안 CCTV가 작동하며,
            노쇼 방지 보증제와 인하 페이 에스크로가 자동 적용됩니다.
          </div>

          {CAMPUS_ZONES.map((zone) => {
            const isHighlighted =
              highlightedZoneName &&
              (zone.name.includes(highlightedZoneName) || highlightedZoneName.includes(zone.name));
            return (
              <div
                key={zone.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  isHighlighted
                    ? 'border-indigo-500 bg-indigo-50/50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                      <h3 className="text-sm font-bold text-slate-900">{zone.name}</h3>
                      <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                        {zone.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{zone.directions}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2.5 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Video className="w-3.5 h-3.5 text-emerald-600" />
                        CCTV 상시 녹화
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        운영 {zone.hours}
                      </span>
                    </div>
                  </div>
                  {onSelectZone && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectZone(zone);
                        onClose();
                      }}
                      className="shrink-0 min-h-[40px] px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      선택
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

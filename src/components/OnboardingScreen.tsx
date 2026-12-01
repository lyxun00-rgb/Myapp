import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  IdCard,
  Mail,
  ShieldCheck,
  Timer,
  Upload,
} from 'lucide-react';
import { DEPARTMENTS, type StudentProfile } from '../data/campusData';

interface OnboardingScreenProps {
  profile: StudentProfile;
  onComplete: (updatedProfile: StudentProfile) => void;
  onSkipToMarket?: () => void;
}

export function OnboardingScreen({
  profile,
  onComplete,
  onSkipToMarket,
}: OnboardingScreenProps) {
  const [authMethod, setAuthMethod] = useState<'webmail' | 'ocr'>('webmail');
  const [studentId, setStudentId] = useState(profile.studentId || '20241829');
  const [studentName, setStudentName] = useState(profile.name || '박서연');
  const [department, setDepartment] = useState(profile.department || '항공운항과');
  const [otpDigits, setOtpDigits] = useState<string[]>(['2', '8', '4', '9', '1', '0']);
  const [secondsLeft, setSecondsLeft] = useState(167); // 02:47
  const [resendToast, setResendToast] = useState<string | null>(null);
  const [ocrFileName, setOcrFileName] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60,
  ).padStart(2, '0')}`;

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    setErrorMsg(null);
    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    setSecondsLeft(180);
    setOtpDigits(['2', '8', '4', '9', '1', '0']);
    setResendToast(`${studentId || '20241829'}@itc.ac.kr 메일로 인증번호 6자리를 재발송했습니다.`);
    setErrorMsg(null);
    window.setTimeout(() => setResendToast(null), 3500);
  };

  const handleComplete = () => {
    if (!studentId.trim()) {
      setErrorMsg('학번(포털 웹메일 아이디)을 입력해 주세요.');
      return;
    }
    if (authMethod === 'webmail' && otpDigits.some((d) => !d)) {
      setErrorMsg('인증번호 6자리를 모두 입력해 주세요.');
      return;
    }
    if (authMethod === 'ocr' && !ocrFileName) {
      setOcrFileName('inha_mobile_student_id_20241829.png');
    }

    const cleanId = studentId.trim().replace(/@itc\.ac\.kr$/i, '');
    const admissionYear = cleanId.length >= 4 ? `${cleanId.slice(2, 4)}학번` : '23학번';

    onComplete({
      ...profile,
      name: studentName.trim() || '박서연',
      studentId: cleanId,
      email: `${cleanId}@itc.ac.kr`,
      department,
      admissionYear,
      verified: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#F6F7FB]/90 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onSkipToMarket ?? handleComplete}
            className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl bg-white border border-slate-200/80 text-slate-700 hover:bg-slate-50 transition-colors"
            aria-label="마켓으로 이동"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="px-4 py-1.5 rounded-full bg-white border border-slate-200/70 shadow-2xs text-xs font-semibold text-[#4F46E5] whitespace-nowrap">
            1/2 학생 인증
          </div>

          <button
            type="button"
            onClick={handleComplete}
            className="min-h-[44px] px-2 text-xs font-semibold text-slate-500 hover:text-slate-900 whitespace-nowrap"
          >
            둘러보기
          </button>
        </div>
        <div className="max-w-3xl mx-auto px-4">
          <div className="h-1 w-full bg-indigo-100 rounded-full overflow-hidden">
            <div className="h-full w-1/2 bg-[#4F46E5] rounded-full" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-6 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Intro Column on Desktop / Top Header on Mobile */}
          <div className="lg:col-span-5 space-y-5">
            <div className="relative inline-flex w-14 h-14 rounded-2xl bg-white border border-slate-200/70 shadow-xs items-center justify-center">
              <span className="text-lg font-extrabold tracking-tight text-[#4F46E5]">ITC</span>
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2 ring-[#F6F7FB]">
                <Check className="w-3 h-3" strokeWidth={3} />
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 leading-[1.32] tracking-tight text-balance">
                인하공전 학우들만 모인
                <br />
                안전한 0% 클린 캠퍼스 장터
              </h1>
              <p className="mt-2.5 text-sm text-slate-500 leading-relaxed">
                외부인과 사기꾼 걱정 없이, 인증된{' '}
                <span className="font-semibold text-slate-700">@itc.ac.kr</span> 학우들과
                안전하게 거래하세요.
              </p>
            </div>

            {/* Security System Card */}
            <div className="rounded-2xl bg-white border border-slate-200/70 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">1인 1계정 철저 보안 체계</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  졸업·제적 시 마켓 접근 권한이 자동 회수됩니다.
                </p>
              </div>
            </div>
          </div>

          {/* Right Verification Card */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 space-y-5">
              {/* Segmented Switch */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F4F5FA] rounded-2xl">
                <button
                  type="button"
                  onClick={() => setAuthMethod('webmail')}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    authMethod === 'webmail'
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  웹메일 인증
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMethod('ocr')}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    authMethod === 'ocr'
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <IdCard className="w-4 h-4 shrink-0" />
                  모바일 학생증 OCR
                </button>
              </div>

              {authMethod === 'webmail' ? (
                <div className="space-y-4">
                  {/* Student Profile Quick Inputs */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        이름 (학우명)
                      </label>
                      <input
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="박서연"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7FB] border border-slate-200/80 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        소속 학과
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl bg-[#F6F7FB] border border-slate-200/80 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                      >
                        {DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Webmail Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-2">
                      인하공업전문대학 포털 웹메일
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 flex items-center h-12 px-3.5 rounded-xl bg-[#F6F7FB] border border-slate-200/80 focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500">
                        <input
                          type="text"
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          placeholder="학번 입력 (예: 20241829)"
                          className="w-full bg-transparent text-sm font-semibold text-slate-900 font-mono-num focus:outline-none"
                        />
                        <span className="shrink-0 ml-2 px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 text-xs font-medium text-slate-500">
                          @itc.ac.kr
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleResend}
                        className="h-12 px-4 rounded-xl bg-[#EEF0FF] text-[#4F46E5] text-xs font-bold hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0"
                      >
                        재발송
                      </button>
                    </div>
                  </div>

                  {/* OTP Code Boxes */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-800">인증번호 6자리</span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5A36] font-mono-num">
                        <Timer className="w-3.5 h-3.5" />
                        {formattedTimer} 남음
                      </span>
                    </div>

                    <div className="grid grid-cols-6 gap-2">
                      {otpDigits.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => {
                            inputRefs.current[index] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          aria-label={`인증번호 ${index + 1}번째 자리`}
                          className="h-12 w-full rounded-xl bg-[#F6F7FB] border border-slate-200/90 text-center text-base font-bold text-slate-900 font-mono-num focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-500/20"
                        />
                      ))}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      {resendToast ? (
                        <span className="text-xs font-medium text-emerald-700">{resendToast}</span>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={handleResend}
                        className="text-xs text-slate-500 underline underline-offset-4 hover:text-slate-800"
                      >
                        인증 메일이 오지 않나요?
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-2xl border-2 border-dashed border-indigo-200 bg-[#F8F9FF] p-6 text-center">
                    <Upload className="w-8 h-8 text-[#4F46E5] mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-900">
                      모바일 학생증 캡처 이미지를 올려주세요
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      학번·성명·학과를 자동 인식해 3초 만에 인증합니다.
                    </p>
                    <label className="mt-4 inline-flex min-h-[44px] items-center justify-center px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-bold cursor-pointer hover:bg-indigo-700 transition-colors">
                      학생증 이미지 선택
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setOcrFileName(file.name);
                            setErrorMsg(null);
                          }
                        }}
                      />
                    </label>
                    {ocrFileName && (
                      <p className="mt-3 text-xs font-semibold text-emerald-700">
                        인식 완료: {ocrFileName} ({department} {studentName})
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Social Proof Info Box */}
              <div className="rounded-2xl bg-[#EEF0FF] p-3.5 flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-[#4F46E5] shrink-0" />
                <p className="text-xs font-semibold text-[#3730A3] leading-snug">
                  현재 재학생 <span className="font-bold tabular-nums">6,420명 중 84%</span>가
                  인증을 완료했습니다.
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {errorMsg}
                </div>
              )}
            </div>

            {/* Primary Coral CTA */}
            <button
              type="button"
              onClick={handleComplete}
              className="w-full min-h-[52px] px-5 py-3.5 rounded-2xl bg-[#FF5A36] hover:bg-[#EB4B27] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition-all"
            >
              인증 완료하고 캠퍼스 마켓 시작하기
              <ArrowRight className="w-5 h-5" />
            </button>

            <p className="text-center text-xs text-slate-400 leading-relaxed">
              입력된 학생 정보는 철저히 암호화되며 재학생 인증 목적으로만 사용됩니다.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

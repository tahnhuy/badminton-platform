import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, LoaderCircle, MailCheck } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertPresence } from '@/components/common/alert-presence';
import { OtpInput } from '@/components/common/otp-input';
import { ApiError } from '@/shared/api/http-client';
import { authApi, type RegistrationChallenge } from '../auth-api';
import { useAuth } from '../use-auth';
import { clearRegisterDraft } from './register-draft';
import { RegisterShell } from './register-shell';
import type { RegisterResultState } from './register-result-state';

interface VerifyState {
  challenge?: RegistrationChallenge;
  email?: string;
  fullName?: string;
}

const VERIFY_STATE_KEY = 'smashpro.registerVerify.v1';

function maskEmail(email: string | undefined): string {
  if (!email) return 'email của bạn';
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const head = local.slice(0, 1);
  return `${head}${'*'.repeat(Math.min(6, Math.max(2, local.length - 1)))}@${domain}`;
}

function readVerifyState(): VerifyState {
  try {
    const raw = sessionStorage.getItem(VERIFY_STATE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as VerifyState;
    if (!parsed.challenge || typeof parsed.challenge.challengeId !== 'string') return {};
    if (new Date(parsed.challenge.sessionExpiresAt ?? parsed.challenge.expiresAt).getTime() <= Date.now()) return {};
    return parsed;
  } catch {
    return {};
  }
}

function writeVerifyState(state: VerifyState) {
  try { sessionStorage.setItem(VERIFY_STATE_KEY, JSON.stringify(state)); } catch { /* storage may be unavailable */ }
}

function clearVerifyState() {
  try { sessionStorage.removeItem(VERIFY_STATE_KEY); } catch { /* ignore */ }
}

function otpErrorMessage(reason: unknown): string {
  if (!(reason instanceof ApiError)) return 'Không thể kết nối đến máy chủ. Vui lòng thử lại.';
  switch (reason.code) {
    case 'AUTH_OTP_INVALID': return 'Mã xác minh không đúng. Vui lòng kiểm tra lại.';
    case 'AUTH_OTP_EXPIRED': return 'Mã xác minh đã hết hạn. Hãy bắt đầu lại yêu cầu để nhận mã mới.';
    case 'AUTH_OTP_LOCKED': return 'Bạn đã nhập sai quá nhiều lần nên mã này bị khóa. Hãy bắt đầu lại yêu cầu để nhận mã mới.';
    case 'AUTH_OTP_RESEND_TOO_SOON': return 'Vui lòng chờ một chút trước khi gửi lại mã.';
    case 'AUTH_RATE_LIMITED': return 'Bạn đã yêu cầu quá nhiều mã. Vui lòng thử lại sau.';
    case 'AUTH_EMAIL_ALREADY_REGISTERED': return 'Email này vừa được đăng ký. Hãy đăng nhập hoặc quên mật khẩu.';
    case 'AUTH_REGISTRATION_EXPIRED': return 'Phiên đăng ký đã hết hạn. Hãy nhập lại thông tin để nhận mã mới.';
    default: return 'Không thể xác minh mã. Vui lòng thử lại.';
  }
}

const formatCountdown = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** `/register/verify` — email OTP step that completes registration (email-otp plan §3.1). */
export function RegisterVerifyPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyRegistration } = useAuth();
  const [state] = useState<VerifyState>(() => {
    const routed = (location.state ?? {}) as VerifyState;
    return routed.challenge ? routed : readVerifyState();
  });

  const [challenge, setChallenge] = useState<RegistrationChallenge | undefined>(state.challenge);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [errorKey, setErrorKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (state.challenge && state.email) writeVerifyState(state);
  }, [state]);

  // Two clocks: the code (OTP_TTL_MINUTES, renewed by every resend) and the registration session (the pending
  // registration, PENDING_REGISTRATION_TTL_MINUTES). An expired code can be resent while the session lives.
  const secondsUntil = (iso: string | undefined) => (iso ? Math.max(0, Math.ceil((new Date(iso).getTime() - now) / 1000)) : 0);
  const expiresInSeconds = secondsUntil(challenge?.expiresAt);
  const sessionInSeconds = secondsUntil(challenge?.sessionExpiresAt ?? challenge?.expiresAt);
  const sessionExpired = Boolean(challenge) && (sessionEnded || sessionInSeconds === 0);
  const codeExpired = Boolean(challenge) && !sessionExpired && expiresInSeconds === 0;
  const validUntil = challenge ? new Date(challenge.expiresAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }) : '';

  const resendInSeconds = useMemo(() => {
    if (!challenge) return 0;
    const remaining = new Date(challenge.resendAvailableAt).getTime() - now;
    return Math.max(0, Math.ceil(remaining / 1000));
  }, [challenge, now]);

  const submit = useCallback(async () => {
    if (!challenge || otp.length !== 6 || submitting) return;
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const result = await verifyRegistration({ challengeId: challenge.challengeId, otp });
      clearRegisterDraft();
      clearVerifyState();
      const resultState: RegisterResultState = { result, fullName: state.fullName ?? '', email: state.email ?? '' };
      navigate('/register/result', { replace: true, state: resultState });
    } catch (reason) {
      setError(otpErrorMessage(reason));
      setErrorKey(key => key + 1);
      if (reason instanceof ApiError && reason.code === 'AUTH_REGISTRATION_EXPIRED') setSessionEnded(true);
      if (reason instanceof ApiError && reason.code === 'AUTH_EMAIL_ALREADY_REGISTERED') {
        setChallenge(undefined);
      }
    } finally {
      setSubmitting(false);
    }
  }, [challenge, otp, submitting, verifyRegistration, navigate, state.fullName]);

  const resend = useCallback(async () => {
    if (!challenge || resending || resendInSeconds > 0) return;
    setResending(true);
    setError(null);
    try {
      const response = await authApi.resendRegistrationOtp({ challengeId: challenge.challengeId });
      setChallenge(response.data);
      setOtp('');
      setNotice('Đã gửi mã xác minh mới. Mã cũ không còn hiệu lực.');
    } catch (reason) {
      setError(otpErrorMessage(reason));
      if (reason instanceof ApiError && reason.code === 'AUTH_REGISTRATION_EXPIRED') setSessionEnded(true);
    } finally {
      setResending(false);
    }
  }, [challenge, resending, resendInSeconds]);

  const startOver = () => { clearVerifyState(); navigate('/register', { state: challenge ? { previousChallengeId: challenge.challengeId } : undefined }); };

  if (!challenge) {
    return <Navigate to="/register" replace state={undefined} />;
  }

  return <RegisterShell signInLink>
    <main aria-label="Xác minh email đăng ký" className="mx-auto max-w-110 rounded-panel border border-border/80 bg-card px-6 py-9 shadow-float sm:px-10">
      <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary"><MailCheck className="size-6" /></span>
      <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">Nhập mã xác minh</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Mã gồm 6 chữ số đã gửi tới <strong className="whitespace-nowrap text-foreground">{maskEmail(state.email)}</strong>. Mã có hiệu lực đến <strong className="text-foreground">{validUntil}</strong>.
      </p>

      <AlertPresence presenceKey={error ?? undefined}>{error && <Alert variant="destructive" role="alert" className="mt-5">{error}</Alert>}</AlertPresence>
      <AlertPresence presenceKey={notice ?? undefined}>{notice && <Alert variant="success" role="status" className="mt-5">{notice}</Alert>}</AlertPresence>

      <form className="mt-6 grid gap-4" onSubmit={event => { event.preventDefault(); if (!codeExpired && !sessionExpired) void submit(); }}>
        <OtpInput id="register-otp" label="Mã xác minh" value={otp} onChange={setOtp} disabled={submitting || codeExpired || sessionExpired} errorKey={errorKey} />
        {sessionExpired
          ? <div role="status" className="flex flex-col gap-3 rounded-2xl border border-caution/30 bg-caution-bg px-4 py-3.5 text-sm text-caution-hover">
            <p className="flex items-start gap-2"><Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><span><strong>Phiên đăng ký đã hết hạn.</strong> Nhập lại thông tin để nhận mã mới; câu trả lời khảo sát, email và họ tên vẫn được giữ (trừ mật khẩu và mã PIN).</span></p>
            <Button type="button" variant="brand" onClick={startOver} className="self-start">Nhập lại thông tin</Button>
          </div>
          : codeExpired
            ? <p role="status" className="flex items-start gap-2 rounded-2xl border border-caution/30 bg-caution-bg px-4 py-3 text-sm text-caution-hover">
              <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><span><strong>Mã đã hết hạn.</strong> Bấm "Gửi lại mã" để nhận mã mới.</span>
            </p>
            : <p className="-mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><Clock aria-hidden="true" className="size-3.5" />Mã hết hạn sau <strong className="tabular-nums text-foreground">{formatCountdown(expiresInSeconds)}</strong></p>}
        {!codeExpired && !sessionExpired && <Button type="submit" variant="brand" size="comfortable" disabled={submitting || otp.length !== 6} aria-busy={submitting}>
          {submitting ? <><LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /><span role="status">Đang xác minh…</span></> : 'Xác minh và tạo tài khoản'}
        </Button>}
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Button type="button" variant="ghost" className="h-11 px-2 text-primary" onClick={startOver}>
          <ArrowLeft aria-hidden="true" />Đổi email
        </Button>
        {!sessionExpired && <Button type="button" variant={codeExpired ? 'brand' : 'outline'} className="h-11" onClick={() => void resend()} disabled={resending || resendInSeconds > 0}>
          {resending ? <><LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />Đang gửi…</>
            : resendInSeconds > 0 ? <><Clock aria-hidden="true" />Gửi lại sau {resendInSeconds}s</> : 'Gửi lại mã'}
        </Button>}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Không nhận được email? Kiểm tra thư rác hoặc <Link to="/sign-in" className="font-semibold text-primary underline">đăng nhập</Link> nếu bạn đã có tài khoản.</p>
    </main>
  </RegisterShell>;
}

import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CircleCheck, Store, UserRound } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { AlertPresence } from '@/components/common/alert-presence';
import { FocusAlert } from '@/components/common/focus-alert';
import { ShuttlecockIcon } from '@/components/common/shuttlecock-icon';
import { SignInLayout } from './sign-in-layout';
import { SignInForm } from './sign-in-form';
import { useAuth } from './use-auth';
import { useSignInForm } from './use-sign-in-form';

export function SignInPage() {
  const { form, submit, error, sessionMessage, justRegistered } = useSignInForm();
  const passwordChanged = useAuth().signOutReason === 'passwordChanged';
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  return <SignInLayout>
    <div className="relative mx-auto w-full max-w-95">
      <header className="mb-8">
        <div aria-hidden="true" className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-primary/10"><ShuttlecockIcon size={26} className="-rotate-14" /></div>
        <p className="mb-2 text-sm font-semibold text-primary">Chào mừng trở lại</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Đăng nhập<span aria-hidden="true" className="text-primary">.</span></h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Một tài khoản để kết nối và cùng ra sân.</p>
      </header>
      <AlertPresence presenceKey={notice}>{notice && !error && <Alert variant="success" role="status" className="mb-5">{notice}</Alert>}</AlertPresence>
      <AlertPresence>{passwordChanged && !error && <Alert variant="success" role="status" className="mb-5 flex items-start gap-3">
        <CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0" /><span>Đổi mật khẩu thành công. Vui lòng đăng nhập lại bằng mật khẩu mới.</span>
      </Alert>}</AlertPresence>
      <AlertPresence>{justRegistered && !passwordChanged && !error && <Alert variant="success" role="status" className="mb-5 flex items-start gap-3">
        <CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0" /><span>Tạo tài khoản thành công. Đăng nhập để bắt đầu.</span>
      </Alert>}</AlertPresence>
      <AlertPresence>{sessionMessage && <Alert variant="warning" role="status" className="mb-5">Phiên đăng nhập đã kết thúc. Vui lòng đăng nhập lại.</Alert>}</AlertPresence>
      <FocusAlert message={error} className="mb-5" />
      <SignInForm form={form} submit={submit} />
      <p className="mt-3 text-right text-xs">
        <Link to="/forgot-password" className="font-semibold text-primary underline-offset-4 hover:underline">Quên mật khẩu?</Link>
      </p>
      <div className="mt-7 border-t border-border pt-6">
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
          <UserRound aria-hidden="true" className="mr-1 size-4.5 text-primary" />Lần đầu đến SmashPro?
          <Link to="/register" className="group inline-flex min-h-11 items-center gap-1 rounded-md font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            Tạo tài khoản<ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
          </Link>
        </p>
        <Link to="/hop-tac" className="group mt-3 flex items-center gap-3.5 rounded-2xl border border-primary/15 bg-accent px-4 py-3.5 transition-colors duration-200 hover:border-primary/30 hover:bg-primary/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-sm"><Store className="size-5" /></span>
          <span className="min-w-0 flex-1 text-sm leading-5">
            <span className="block text-muted-foreground">Bạn là chủ sân cầu lông?</span>
            <span className="font-semibold text-primary">Gửi yêu cầu hợp tác</span>
          </span>
          <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  </SignInLayout>;
}

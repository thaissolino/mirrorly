import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/mirrorly/Logo";
import { Input } from "@/components/ui/input";
import { Loader2, ArrowRight, Mail, Lock, User as UserIcon, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { fbqCompleteRegistration } from "@/lib/meta-pixel";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Mirrorly — Entrar ou criar conta" },
      { name: "description", content: "Acesse o Mirrorly com sua conta Google ou crie uma conta com email e senha em segundos." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

type Mode = "choice" | "signup" | "login" | "forgot";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.74-6-6.1s2.7-6.1 6-6.1c1.88 0 3.14.8 3.86 1.49l2.63-2.53C16.83 3.4 14.66 2.5 12 2.5 6.76 2.5 2.5 6.76 2.5 12S6.76 21.5 12 21.5c6.93 0 9.5-4.86 9.5-7.4 0-.5-.05-.88-.12-1.27H12z" />
    </svg>
  );
}

function AuthPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("choice");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    let cancelled = false;
    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      if (data.session) { navigate({ to: "/app" }); return; }
      setChecking(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) navigate({ to: "/app" });
    });
    return () => { cancelled = true; sub.subscription.unsubscribe(); };
  }, [navigate]);

  const startGoogle = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/app` },
    });
    if (error) {
      console.error("[mirrorly] Google sign-in failed", error);
      toast.error(t("auth.errors.googleFailed"));
      setGoogleLoading(false);
    }
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (cleanName.length < 2) return toast.error(t("auth.errors.nameRequired"));
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return toast.error(t("auth.errors.invalidEmail"));
    if (password.length < 6) return toast.error(t("auth.errors.passwordShort"));
    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { emailRedirectTo: `${window.location.origin}/app`, data: { full_name: cleanName, name: cleanName } },
      });
      if (error) throw error;
      if (data.session) {
        fbqCompleteRegistration({ method: "email" });
        toast.success(t("auth.success.accountCreated"));
        navigate({ to: "/app" });
      } else {
        fbqCompleteRegistration({ method: "email", status: "pending_confirmation" });
        toast.success(t("auth.success.verifyEmail"));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("auth.errors.createFailed");
      console.error("[mirrorly] sign-up failed", err);
      toast.error(msg);
    } finally { setSubmitting(false); }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) return toast.error(t("auth.errors.missingFields"));
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) throw error;
      toast.success(t("auth.success.welcomeBack"));
      navigate({ to: "/app" });
    } catch (err) {
      console.error("[mirrorly] login failed", err);
      toast.error(t("auth.errors.credentials"));
    } finally { setSubmitting(false); }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return toast.error(t("auth.errors.invalidEmail"));
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo: `${window.location.origin}/reset-password` });
      if (error) throw error;
      toast.success(t("auth.success.resetSent"));
      setMode("login");
    } catch (err) {
      console.error("[mirrorly] forgot password failed", err);
      toast.error(t("auth.errors.resetFailed"));
    } finally { setSubmitting(false); }
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[oklch(0.10_0.012_270)]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[oklch(0.10_0.012_270)] text-foreground">
      <div className="pointer-events-none absolute left-1/2 top-[-200px] h-[600px] w-[800px] -translate-x-1/2 rounded-full opacity-50"
        style={{ background: "radial-gradient(circle, oklch(0.55 0.22 270 / 0.5), transparent 60%)", filter: "blur(80px)" }}
        aria-hidden="true" />
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
        <a href="/" className="inline-flex items-center" aria-label={t("auth.backToHome")}><Logo /></a>
        <a href="/" className="inline-flex items-center gap-1.5 text-xs text-foreground/60 transition hover:text-foreground/90">
          <ArrowLeft className="h-3.5 w-3.5" />{t("auth.back")}
        </a>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center px-5 pb-16 pt-6 sm:pt-12">
        <div className="text-center">
          <h1 className="text-balance font-display text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl">
            <span className="text-gradient-primary">{t("auth.h1")}</span>
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-sm text-foreground/65 sm:text-base">{t("auth.subtitle")}</p>
        </div>

        <div className="mt-8 w-full rounded-3xl border border-white/10 bg-white/[0.025] p-6 shadow-[0_30px_80px_-30px_oklch(0_0_0_/_0.7)] backdrop-blur-sm sm:p-8">
          <button type="button" onClick={startGoogle} disabled={googleLoading || submitting}
            className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-foreground px-6 py-3.5 text-sm font-medium text-background transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_14px_60px_-5px_oklch(0.72_0.18_265_/_0.55)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100">
            {googleLoading ? (<><Loader2 className="h-4 w-4 animate-spin" />{t("auth.googleLoading")}</>) : (<><GoogleIcon className="h-4 w-4" />{t("auth.google")}</>)}
          </button>

          <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-foreground/40">
            <span className="h-px flex-1 bg-white/10" />{t("auth.or")}<span className="h-px flex-1 bg-white/10" />
          </div>

          {mode === "choice" && (
            <div className="flex flex-col gap-3">
              <button type="button" onClick={() => setMode("signup")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-medium text-foreground transition hover:border-primary/40 hover:bg-white/[0.07]">
                {t("auth.createEmail")}<ArrowRight className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setMode("login")} className="text-center text-xs text-foreground/55 transition hover:text-foreground/85">{t("auth.haveAccount")}</button>
            </div>
          )}

          {mode === "signup" && (
            <form onSubmit={handleSignup} className="flex flex-col gap-3">
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                <Input type="text" placeholder={t("auth.name")} value={name} onChange={(e) => setName(e.target.value)}
                  className="h-11 rounded-xl border-white/10 bg-white/[0.03] pl-9 text-sm placeholder:text-foreground/35" autoComplete="name" required />
              </div>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                <Input type="email" placeholder={t("auth.email")} value={email} onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-xl border-white/10 bg-white/[0.03] pl-9 text-sm placeholder:text-foreground/35" autoComplete="email" required />
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                <Input type={showPassword ? "text" : "password"} placeholder={t("auth.passwordSignup")} value={password} onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-xl border-white/10 bg-white/[0.03] pl-9 pr-10 text-sm placeholder:text-foreground/35" autoComplete="new-password" minLength={6} required />
                <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-foreground/50 transition hover:text-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <button type="submit" disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-[oklch(0.72_0.18_285)] to-[oklch(0.68_0.22_305)] px-6 py-3.5 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.01] hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100">
                {submitting ? (<><Loader2 className="h-4 w-4 animate-spin" />{t("auth.creating")}</>) : (<>{t("auth.createAccount")}<ArrowRight className="h-4 w-4" /></>)}
              </button>
              <button type="button" onClick={() => setMode("login")} className="mt-1 text-center text-xs text-foreground/55 transition hover:text-foreground/85">{t("auth.haveAccountLink")}</button>
            </form>
          )}

          {mode === "login" && (
            <form onSubmit={handleLogin} className="flex flex-col gap-3">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                <Input type="email" placeholder={t("auth.email")} value={email} onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-xl border-white/10 bg-white/[0.03] pl-9 text-sm placeholder:text-foreground/35" autoComplete="email" required />
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                <Input type={showPassword ? "text" : "password"} placeholder={t("auth.password")} value={password} onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-xl border-white/10 bg-white/[0.03] pl-9 pr-10 text-sm placeholder:text-foreground/35" autoComplete="current-password" required />
                <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-foreground/50 transition hover:text-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <button type="button" onClick={() => setMode("forgot")} className="-mt-1 self-end text-xs text-foreground/55 transition hover:text-foreground/85">{t("auth.forgot")}</button>
              <button type="submit" disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 text-sm font-medium text-background transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100">
                {submitting ? (<><Loader2 className="h-4 w-4 animate-spin" />{t("auth.signingIn")}</>) : (<>{t("auth.signIn")}<ArrowRight className="h-4 w-4" /></>)}
              </button>
              <button type="button" onClick={() => setMode("signup")} className="mt-1 text-center text-xs text-foreground/55 transition hover:text-foreground/85">{t("auth.noAccountLink")}</button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgot} className="flex flex-col gap-3">
              <p className="text-sm text-foreground/65">{t("auth.forgotIntro")}</p>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                <Input type="email" placeholder={t("auth.email")} value={email} onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-xl border-white/10 bg-white/[0.03] pl-9 text-sm placeholder:text-foreground/35" autoComplete="email" required />
              </div>
              <button type="submit" disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-[oklch(0.72_0.18_285)] to-[oklch(0.68_0.22_305)] px-6 py-3.5 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.01] hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100">
                {submitting ? (<><Loader2 className="h-4 w-4 animate-spin" />{t("auth.sendingReset")}</>) : (<>{t("auth.sendReset")}<ArrowRight className="h-4 w-4" /></>)}
              </button>
              <button type="button" onClick={() => setMode("login")} className="mt-1 text-center text-xs text-foreground/55 transition hover:text-foreground/85">{t("auth.backToLogin")}</button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-[11px] text-foreground/40">{t("auth.secureLogin")}</p>
      </main>
    </div>
  );
}

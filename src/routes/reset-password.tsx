import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/mirrorly/Logo";
import { Input } from "@/components/ui/input";
import { Loader2, ArrowRight, Lock, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Mirrorly — Redefinir senha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => { if (data.session) setReady(true); });
    return () => sub.subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (password.length < 6) return toast.error(t("auth.errors.passwordShort"));
    if (password !== confirm) return toast.error(t("auth.errors.passwordsMismatch"));
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success(t("auth.success.passwordUpdated"));
      navigate({ to: "/app" });
    } catch (err) {
      console.error("[mirrorly] reset password failed", err);
      const msg = err instanceof Error ? err.message : t("auth.errors.resetUpdateFailed");
      toast.error(msg);
    } finally { setSubmitting(false); }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[oklch(0.10_0.012_270)] text-foreground">
      <div className="pointer-events-none absolute left-1/2 top-[-200px] h-[600px] w-[800px] -translate-x-1/2 rounded-full opacity-50"
        style={{ background: "radial-gradient(circle, oklch(0.55 0.22 270 / 0.5), transparent 60%)", filter: "blur(80px)" }} aria-hidden="true" />
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
        <a href="/" className="inline-flex items-center" aria-label={t("auth.backToHome")}><Logo /></a>
      </header>
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center px-5 pb-16 pt-6 sm:pt-12">
        <div className="text-center">
          <h1 className="text-balance font-display text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl">
            <span className="text-gradient-primary">{t("reset.h1")}</span>
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-sm text-foreground/65 sm:text-base">{t("reset.subtitle")}</p>
        </div>
        <div className="mt-8 w-full rounded-3xl border border-white/10 bg-white/[0.025] p-6 shadow-[0_30px_80px_-30px_oklch(0_0_0_/_0.7)] backdrop-blur-sm sm:p-8">
          {!ready ? (
            <div className="flex flex-col items-center gap-3 py-6 text-sm text-foreground/65">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />{t("reset.validating")}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                <Input type={show ? "text" : "password"} placeholder={t("reset.newPassword")} value={password} onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-xl border-white/10 bg-white/[0.03] pl-9 pr-10 text-sm placeholder:text-foreground/35" autoComplete="new-password" minLength={6} required />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? t("auth.hidePassword") : t("auth.showPassword")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-foreground/50 transition hover:text-foreground">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                <Input type={show ? "text" : "password"} placeholder={t("reset.confirmPassword")} value={confirm} onChange={(e) => setConfirm(e.target.value)}
                  className="h-11 rounded-xl border-white/10 bg-white/[0.03] pl-9 pr-10 text-sm placeholder:text-foreground/35" autoComplete="new-password" minLength={6} required />
              </div>
              <button type="submit" disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-[oklch(0.72_0.18_285)] to-[oklch(0.68_0.22_305)] px-6 py-3.5 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.01] hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100">
                {submitting ? (<><Loader2 className="h-4 w-4 animate-spin" />{t("reset.saving")}</>) : (<>{t("reset.save")}<ArrowRight className="h-4 w-4" /></>)}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

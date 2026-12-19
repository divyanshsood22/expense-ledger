import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brand } from "@/components/Brand";
import Footer from "@/components/Footer";
import { verifyAccessCode, ApiError } from "@/lib/api";

interface AccessCodeProps {
  onSuccess: () => void;
}

export default function AccessCode({ onSuccess }: AccessCodeProps) {
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!code || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await verifyAccessCode(code);
      onSuccess();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Incorrect access code. Try again.");
      } else if (err instanceof ApiError && err.status === 429) {
        setError("Too many attempts. Please wait a few minutes and try again.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      {/* ambient champagne glows */}
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 size-[34rem] -translate-x-1/2 rounded-full bg-gold-soft/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-48 -right-24 size-[26rem] rounded-full bg-gold-pale/50 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] shadow-lux-lg ring-1 ring-border animate-fade-up lg:grid-cols-[1.1fr_1fr]">
        {/* Brand panel */}
        <section className="ink-panel relative flex flex-col justify-between gap-8 px-7 py-8 sm:px-10 sm:py-12 lg:min-h-[36rem]">
          <Brand dark />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-soft">
              Private ledger
            </p>
            <h1 className="mt-4 font-serif text-[2.6rem] leading-[1.05] sm:text-6xl text-[#f6f1e7]">
              Every rupee,
              <br />
              <span className="italic text-gold-pale">precisely</span> accounted.
            </h1>
            <div className="gold-rule mt-8 w-40" />
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-[#f6f1e7]/65">
              A ledger maintained by Mr. Sood to track his expenses.
            </p>
          </div>
          <p className="flex items-center gap-2 text-xs tracking-wide text-[#f6f1e7]/50">
            <ShieldCheck className="size-4 shrink-0 text-gold-soft" />
            Secured by a private code, generated via Kairo.
          </p>
        </section>

        {/* Form panel */}
        <section className="flex flex-col justify-center bg-card px-7 py-10 sm:px-10 sm:py-12">
          <h2 className="font-serif text-3xl text-foreground">Welcome back</h2>

          <form onSubmit={handleSubmit} className="mt-9 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="access-code" className="eyebrow">
                Access code
              </Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gold" />
                <Input
                  id="access-code"
                  type={showCode ? "text" : "password"}
                  autoComplete="off"
                  autoFocus
                  placeholder="••••••••"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={isSubmitting}
                  className="h-14 rounded-2xl border-input bg-background/60 pl-11 pr-12 text-base tracking-[0.2em] shadow-inner transition-all placeholder:text-muted-foreground/50 focus-visible:border-gold focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-gold/15"
                />
                <button
                  type="button"
                  onClick={() => setShowCode((v) => !v)}
                  aria-label={showCode ? "Hide access code" : "Show access code"}
                  className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {showCode ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-2xl border border-destructive/25 bg-destructive/[0.06] px-4 py-3 text-sm text-destructive animate-fade-in"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={!code || isSubmitting}
              className="group h-14 rounded-2xl bg-ink text-[15px] font-medium tracking-wide text-[#f6f1e7] shadow-lux transition-all hover:bg-ink-soft hover:shadow-lux-lg disabled:opacity-40"
            >
              {isSubmitting ? "Verifying…" : "Submit"}
            </Button>

          </form>
        </section>
      </div>
      <Footer className="relative mt-10 px-0 sm:px-0" />
    </div>
  );
}

import { useEffect, useState } from "react";
import AccessCode from "@/pages/AccessCode";
import Dashboard from "@/pages/Dashboard";
import History from "@/pages/History";
import Analytics from "@/pages/Analytics";
import Nav, { type View } from "@/components/Nav";
import { BrandMark } from "@/components/Brand";
import Footer from "@/components/Footer";
import { checkSession } from "@/lib/api";

type AuthState = "checking" | "authenticated" | "unauthenticated";

export default function App() {
  const [authState, setAuthState] = useState<AuthState>("checking");
  const [view, setView] = useState<View>("dashboard");

  useEffect(() => {
    let cancelled = false;

    checkSession()
      .then(() => {
        if (!cancelled) setAuthState("authenticated");
      })
      .catch(() => {
        if (!cancelled) setAuthState("unauthenticated");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (authState === "checking") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-5">
        <BrandMark className="size-14 text-2xl animate-fade-in" />
        <div className="text-center animate-fade-in">
          <p className="font-serif text-2xl text-foreground">Ledger</p>
          <p className="eyebrow mt-2">Opening your ledger</p>
        </div>
        <div className="gold-rule w-24 animate-pulse" />
      </div>
    );
  }

  if (authState === "unauthenticated") {
    return <AccessCode onSuccess={() => setAuthState("authenticated")} />;
  }

  return (
    <div className="min-h-dvh">
      <Nav current={view} onNavigate={setView} />
      <main
        key={view}
        className="mx-auto max-w-5xl px-4 pb-16 pt-8 animate-fade-up sm:px-6 sm:pt-12"
      >
        {view === "dashboard" && <Dashboard />}
        {view === "history" && <History />}
        {view === "analytics" && <Analytics />}
      </main>
      <Footer />
    </div>
  );
}

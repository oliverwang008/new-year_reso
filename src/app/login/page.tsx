"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

  async function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${siteUrl}/auth/callback` },
        });
        if (error) throw error;
        if (data.session) {
          router.push("/app");
          router.refresh();
        } else {
          setNotice(
            "Check your inbox to confirm your email, then sign in. (You can disable this step in Supabase for faster dev — see README.)"
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/app");
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${siteUrl}/auth/callback` },
    });
    if (error) setError(error.message);
  }

  return (
    <div className="auth-wrap">
      <div className="brand" style={{ justifyContent: "center", marginBottom: 20 }}>
        <Sparkle size={24} strokeWidth={1.5} />
        Resolute
      </div>
      <div className="auth-card">
        <h1 className="display">
          {mode === "signin" ? "Welcome back" : "Begin your year"}
        </h1>
        <p className="muted" style={{ fontSize: 14 }}>
          {mode === "signin"
            ? "Sign in to pick up your streak."
            : "Create an account — it's free, and your resolutions sync across devices."}
        </p>

        <form onSubmit={handleEmail}>
          <label className="fld" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <label className="fld" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="at least 6 characters"
          />
          <button className="btn btn-primary btn-block mt" type="submit" disabled={busy}>
            {busy ? "One moment…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        {error && <div className="auth-err" role="alert">{error}</div>}
        {notice && <div className="auth-ok" role="status">{notice}</div>}

        <div className="divider">or</div>
        <button className="btn btn-ghost btn-block" onClick={handleGoogle} type="button">
          Continue with Google
        </button>
        <p className="faint" style={{ fontSize: 12, marginTop: 10 }}>
          Google sign-in needs OAuth configured in Supabase (optional — see README).
        </p>

        <hr className="sep" />
        <p className="center muted" style={{ margin: 0, fontSize: 14 }}>
          {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
          <button
            className="auth-toggle"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError(null);
              setNotice(null);
            }}
          >
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}

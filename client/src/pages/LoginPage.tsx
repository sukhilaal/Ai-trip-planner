import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { isFirebaseConfigured } from "@/lib/firebase";
import { getApiErrorMessage } from "@/lib/api";
import { AnimatedGlobeLogo } from "@/components/AnimatedGlobeLogo";
import { CoinIcon } from "@/components/CoinIcon";

export const LoginPage: React.FC = () => {
  const { user, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/dashboard";

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return <Navigate to={from} replace />;
  }

  const handleGoogleLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Google sign-in failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md items-center px-4 py-12">
      <div className="relative w-full overflow-hidden rounded-[2.5rem] border border-white/25 bg-[#0E4D52] p-8 text-white shadow-[0_24px_60px_rgba(14,77,82,0.3)] sm:p-10">
        <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-[#F5A623]/25 blur-3xl" />

        <div className="relative space-y-5 text-center">
          <div className="flex justify-center">
            <AnimatedGlobeLogo size={54} showWordmark />
          </div>
          <div>
            <h1 className="font-display text-4xl text-white">Welcome Back</h1>
            <p className="mt-1.5 text-sm text-white/80">
              Sign in with Google to save trips and manage your wallet.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-2.5 text-sm text-white backdrop-blur-md">
            <CoinIcon className="h-4 w-4 text-[#FDE68A]" />
            <span>150 free coins on first sign-in</span>
          </div>

          {!isFirebaseConfigured && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/40 bg-amber-500/20 p-3.5 text-left text-xs text-amber-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Firebase config missing in environment variables.</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-300/40 bg-red-500/20 p-3 text-left text-sm text-red-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <span className="btn-red-beam w-full">
            <button
              onClick={handleGoogleLogin}
              disabled={submitting}
              className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-white/35 bg-white/20 px-6 text-sm font-bold text-white backdrop-blur-xl transition hover:bg-white/30 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1H12v2.9h5.35c-.25 1.35-1.02 2.5-2.18 3.27v2.7h3.52c2.06-1.9 3.25-4.7 3.25-8.02 0-.58-.05-1.15-.15-1.7z"
                  />
                  <path
                    fill="currentColor"
                    opacity=".8"
                    d="M12 22c2.95 0 5.42-.98 7.23-2.65l-3.52-2.7c-.98.66-2.23 1.05-3.71 1.05-2.85 0-5.27-1.92-6.13-4.51H2.23v2.8C4.03 19.56 7.72 22 12 22z"
                  />
                  <path
                    fill="currentColor"
                    opacity=".6"
                    d="M5.87 13.19A6.01 6.01 0 0 1 5.55 11c0-.76.13-1.5.32-2.19V6.01H2.23A10 10 0 0 0 2 11c0 1.61.39 3.13 1.07 4.48l2.8-2.29z"
                  />
                  <path
                    fill="currentColor"
                    opacity=".9"
                    d="M12 4.3c1.6 0 3.04.55 4.18 1.63l3.13-3.13C17.41 1.02 14.94 0 12 0 7.72 0 4.03 2.44 2.23 6.01l3.64 2.8C6.73 6.22 9.15 4.3 12 4.3z"
                  />
                </svg>
              )}
              Continue with Google
            </button>
          </span>

          <p className="flex items-center justify-center gap-1.5 pt-2 text-xs text-white/70">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secured with Google Sign-In.
          </p>
        </div>
      </div>
    </div>
  );
};

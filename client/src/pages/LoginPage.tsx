import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Coins, Compass, Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { isFirebaseConfigured } from "@/lib/firebase";
import { getApiErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <Card className="w-full shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Compass className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Welcome to Trip AI</CardTitle>
          <CardDescription>
            Sign in with your Google account to plan trips, save history, and unlock
            free welcome coins.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
            <Coins className="h-5 w-5 shrink-0 text-amber-600" />
            <span>
              New users receive <strong>150 free trip coins</strong> automatically on
              first sign-in.
            </span>
          </div>

          {!isFirebaseConfigured && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <strong>Firebase config required:</strong> Add your{" "}
                <code>VITE_FIREBASE_*</code> keys in <code>client/.env</code> (and
                Firebase Admin keys in <code>server/.env</code>) to enable live Google
                Sign-In.
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button
            size="lg"
            className="w-full"
            onClick={handleGoogleLogin}
            disabled={submitting}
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
          </Button>

          <p className="flex items-center justify-center gap-1.5 pt-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            Protected by HTTP-only session cookies & Firebase verification.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

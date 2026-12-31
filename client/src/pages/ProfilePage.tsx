import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Loader2, LogOut, Shield, User } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/utils";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CoinIcon } from "@/components/CoinIcon";

export const ProfilePage: React.FC = () => {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setError(null);
    try {
      await api.patch("/auth/profile", { name: name.trim() });
      await refreshUser();
      setMsg("Profile updated successfully.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to update profile."));
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl text-[#0E4D52] sm:text-5xl">
        My Profile
      </h1>

      <div className="glass-card-light rounded-[2.25rem] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-4 border-b border-[#0E4D52]/10 pb-6">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.name || "User"}
              className="h-16 w-16 rounded-full object-cover ring-2 ring-[#F5A623]/50"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0E4D52]/10 text-[#0E4D52]">
              <User className="h-8 w-8" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-sans text-xl font-bold text-[#0E4D52]">
              {user.name || "Traveler"}
            </h2>
            <p className="truncate text-sm text-[#0E4D52]/70">{user.email}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <Badge className="bg-[#0E4D52] text-white">
                <Shield className="mr-1 h-3 w-3" />
                {user.role}
              </Badge>
              <Badge className="bg-[#F5A623]/20 text-[#0E4D52]">
                <CoinIcon className="mr-1 h-3.5 w-3.5 text-[#0E4D52]" />
                {user.coinBalance} coins
              </Badge>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="fullName" className="text-[#0E4D52]">
              Full Name
            </Label>
            <Input
              id="fullName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              className="h-11 rounded-full bg-white/80 px-4"
            />
          </div>

          <div className="grid gap-4 rounded-2xl bg-[#0E4D52]/5 p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#0E4D52]/60">Member Since</p>
              <p className="font-semibold text-[#0E4D52]">
                {formatDate(user.createdAt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#0E4D52]/60">Last Login</p>
              <p className="font-semibold text-[#0E4D52]">
                {user.lastLoginAt ? formatDate(user.lastLoginAt) : "Today"}
              </p>
            </div>
          </div>

          {msg && (
            <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {msg}
            </p>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="btn-red-beam">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0E4D52] px-7 text-sm font-bold text-white transition hover:bg-[#15686F] disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Changes
              </button>
            </span>

            <span className="btn-red-beam">
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-red-300 bg-red-50 px-6 text-sm font-bold text-red-700 transition hover:bg-red-100"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};

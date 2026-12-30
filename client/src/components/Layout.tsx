import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Coins,
  Compass,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "Home", icon: Compass, auth: false },
  { to: "/plan", label: "Plan a Trip", icon: Sparkles, auth: true },
  { to: "/trips", label: "My Trips", icon: Map, auth: true },
  { to: "/coins", label: "Buy Coins", icon: Coins, auth: false },
  { to: "/guides", label: "Travel Guides", icon: Compass, auth: false },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setMobileOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-extrabold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Compass className="h-5 w-5" />
            </span>
            <span>
              Trip<span className="text-primary">AI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems
              .filter((item) => !item.auth || user)
              .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            {user && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )
                }
              >
                Dashboard
              </NavLink>
            )}
            {user?.role === "ADMIN" && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent/15 text-accent"
                      : "text-accent hover:bg-accent/10"
                  )
                }
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </NavLink>
            )}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <Link
                  to="/coins"
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
                >
                  <Coins className="h-4 w-4 text-amber-600" />
                  {user.coinBalance}
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-medium hover:bg-muted"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.name || "Profile"}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <User className="h-4 w-4" />
                    </span>
                  )}
                  <span className="max-w-[120px] truncate">
                    {user.name || user.email.split("@")[0]}
                  </span>
                </Link>
                <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button asChild>
                <Link to="/login">Sign in with Google</Link>
              </Button>
            )}
          </div>

          <button
            className="inline-flex items-center justify-center rounded-lg p-2 md:hidden hover:bg-muted"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t bg-card px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1">
              {navItems
                .filter((item) => !item.auth || user)
                .map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium",
                        isActive ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"
                      )
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                ))}
              {user && (
                <>
                  <NavLink
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </NavLink>
                  <NavLink
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                  >
                    <User className="h-4 w-4" />
                    Profile ({user.coinBalance} coins)
                  </NavLink>
                  {user.role === "ADMIN" && (
                    <NavLink
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-accent hover:bg-accent/10"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Dashboard
                    </NavLink>
                  )}
                  <Button variant="outline" className="mt-2 justify-start" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </Button>
                </>
              )}
              {!user && (
                <Button asChild className="mt-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    Sign in with Google
                  </Link>
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t bg-card py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-display font-bold text-foreground">
            <Compass className="h-5 w-5 text-primary" />
            Trip AI
          </div>
          <div className="flex flex-wrap justify-center gap-5">
            <Link to="/plan" className="hover:text-foreground">Plan a Trip</Link>
            <Link to="/guides" className="hover:text-foreground">Travel Guides</Link>
            <Link to="/coins" className="hover:text-foreground">Buy Coins</Link>
            <Link to="/transactions" className="hover:text-foreground">Transactions</Link>
          </div>
          <p>&copy; {new Date().getFullYear()} Trip AI. Multi-Agent Travel Planning.</p>
        </div>
      </footer>
    </div>
  );
};

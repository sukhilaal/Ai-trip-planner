import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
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
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setMobileOpen(false);
  };

  const visibleNav = [
    ...navItems.filter((item) => !item.auth || user),
    ...(user
      ? [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, auth: true }]
      : []),
  ];

  const isRouteActive = (to: string) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 h-16 border-b border-border/70 bg-card/80 backdrop-blur-xl supports-[backdrop-filter]:bg-card/65">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 font-display text-xl font-extrabold"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-teal-800 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </span>
            <span className="whitespace-nowrap">
              Trip<span className="text-primary">AI</span>
            </span>
          </Link>

          <nav className="hidden h-full items-center gap-1 md:flex">
            {visibleNav.map((item) => {
              const active = isRouteActive(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "relative whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition-colors duration-200",
                    active
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-primary/10"
                    />
                  )}
                  {item.label}
                </NavLink>
              );
            })}
            {user?.role === "ADMIN" && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  cn(
                    "relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition-colors duration-200",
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

          <div className="hidden shrink-0 items-center gap-2.5 md:flex">
            {user ? (
              <>
                <Link
                  to="/coins"
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-200/80 bg-amber-50 px-3 text-sm font-semibold tabular-nums text-amber-800 transition hover:bg-amber-100"
                >
                  <Coins className="h-4 w-4 text-amber-600" />
                  {user.coinBalance}
                </Link>
                <Link
                  to="/profile"
                  className="flex h-9 items-center gap-2 rounded-xl px-2 text-sm font-medium transition hover:bg-muted"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.name || "Profile"}
                      className="h-7 w-7 rounded-full object-cover ring-1 ring-border"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <User className="h-4 w-4" />
                    </span>
                  )}
                  <span className="max-w-[110px] truncate">
                    {user.name || user.email.split("@")[0]}
                  </span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  onClick={handleLogout}
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button asChild className="rounded-xl shadow-sm">
                <Link to="/login">Sign in</Link>
              </Button>
            )}
          </div>

          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-muted md:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="border-b border-t bg-card/95 px-4 py-4 shadow-lg backdrop-blur-xl md:hidden"
            >
              <div className="flex flex-col gap-1">
                {visibleNav.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-foreground hover:bg-muted"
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
                      to="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted"
                    >
                      <User className="h-4 w-4" />
                      Profile ({user.coinBalance} coins)
                    </NavLink>
                    {user.role === "ADMIN" && (
                      <NavLink
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-accent hover:bg-accent/10"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Admin Dashboard
                      </NavLink>
                    )}
                    <Button
                      variant="outline"
                      className="mt-2 justify-start rounded-xl"
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </Button>
                  </>
                )}
                {!user && (
                  <Button asChild className="mt-2 rounded-xl">
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      Sign in with Google
                    </Link>
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t bg-card py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-display font-bold text-foreground">
            <Compass className="h-5 w-5 text-primary" />
            Trip AI
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <Link to="/plan" className="transition hover:text-foreground">Plan a Trip</Link>
            <Link to="/guides" className="transition hover:text-foreground">Travel Guides</Link>
            <Link to="/coins" className="transition hover:text-foreground">Buy Coins</Link>
            <Link to="/transactions" className="transition hover:text-foreground">Transactions</Link>
          </div>
          <p>&copy; {new Date().getFullYear()} Trip AI</p>
        </div>
      </footer>
    </div>
  );
};

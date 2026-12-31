import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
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
import { AnimatedGlobeLogo } from "@/components/AnimatedGlobeLogo";
import { CoinIcon } from "@/components/CoinIcon";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "Home", icon: Compass, auth: false },
  { to: "/plan", label: "Plan a Trip", icon: Sparkles, auth: true },
  { to: "/trips", label: "My Trips", icon: Map, auth: true },
  { to: "/coins", label: "Coins", icon: Compass, auth: false },
  { to: "/guides", label: "Guides", icon: Compass, auth: false },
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
    <div className="flex min-h-screen flex-col bg-[#FAF9F5]">
      <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#0E4D52]/92 text-white backdrop-blur-xl supports-[backdrop-filter]:bg-[#0E4D52]/82">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <AnimatedGlobeLogo size={38} />
            <span className="whitespace-nowrap font-display text-2xl tracking-wide text-white">
              Trip AI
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
                    "relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200",
                    active
                      ? "text-[#0E4D52]"
                      : "text-white/85 hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#F5A623]"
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
                    "relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-[#78C81E] text-[#083438]"
                      : "text-[#F5A623] hover:bg-white/10"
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
                  title="Remaining Trip Coins"
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-white/12 px-3.5 text-sm font-semibold tabular-nums text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  <CoinIcon className="h-4 w-4 text-[#F5A623]" />
                  {user.coinBalance}
                </Link>
                <Link
                  to="/profile"
                  className="flex h-9 items-center gap-2 rounded-full px-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.name || "Profile"}
                      className="h-7 w-7 rounded-full object-cover ring-2 ring-white/30"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white">
                      <User className="h-4 w-4" />
                    </span>
                  )}
                  <span className="max-w-[100px] truncate">
                    {user.name || user.email.split("@")[0]}
                  </span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-white/80 hover:bg-white/10 hover:text-white"
                  onClick={handleLogout}
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <span className="btn-red-beam">
                <Link
                  to="/login"
                  className="inline-flex h-9 items-center rounded-full bg-[#78C81E] px-5 text-sm font-semibold text-[#083438] transition hover:bg-[#86d62b]"
                >
                  Sign in
                </Link>
              </span>
            )}
          </div>

          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:bg-white/10 md:hidden"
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
              className="border-b border-white/10 bg-[#083438]/95 px-4 py-4 shadow-xl backdrop-blur-xl md:hidden"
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
                          ? "bg-[#F5A623] text-[#0E4D52]"
                          : "text-white/90 hover:bg-white/10"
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
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-white/90 hover:bg-white/10"
                    >
                      <CoinIcon className="h-4 w-4 text-[#F5A623]" />
                      Profile ({user.coinBalance} coins)
                    </NavLink>
                    <Button
                      variant="outline"
                      className="mt-2 justify-start rounded-xl border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </Button>
                  </>
                )}
                {!user && (
                  <Button asChild className="mt-2 rounded-xl bg-[#78C81E] text-[#083438] hover:bg-[#86d62b]">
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
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Deep Ocean Teal Reference Footer */}
      <footer className="relative overflow-hidden bg-[#0E4D52] text-white">
        <div className="h-2 w-full bg-[#F5A623]" />
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-12 text-sm text-white/80 sm:flex-row sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <AnimatedGlobeLogo size={36} />
            <span className="font-display text-2xl text-white">Trip AI</span>
          </Link>
          <div className="flex flex-wrap justify-center gap-6">
            <Link to="/plan" className="transition hover:text-[#F5A623]">Plan a Trip</Link>
            <Link to="/guides" className="transition hover:text-[#F5A623]">Travel Guides</Link>
            <Link to="/coins" className="transition hover:text-[#F5A623]">Buy Coins</Link>
            <Link to="/transactions" className="transition hover:text-[#F5A623]">Transactions</Link>
          </div>
          <p className="text-white/70">&copy; {new Date().getFullYear()} Trip AI</p>
        </div>
      </footer>
    </div>
  );
};

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Compass,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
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
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem("trip-ai-theme-v2") !== "light";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("trip-ai-theme-v2", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("trip-ai-theme-v2", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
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

  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  useLayoutEffect(() => {
    const activeItem = visibleNav.find((item) => isRouteActive(item.to));
    const el = activeItem ? itemRefs.current[activeItem.to] : null;
    if (el) {
      setPillStyle({
        left: el.offsetLeft,
        width: el.offsetWidth,
        opacity: 1,
      });
    } else {
      setPillStyle((prev) => ({ ...prev, opacity: 0 }));
    }
  }, [location.pathname, user]);

  useEffect(() => {
    const onResize = () => {
      const activeItem = visibleNav.find((item) => isRouteActive(item.to));
      const el = activeItem ? itemRefs.current[activeItem.to] : null;
      if (el) {
        setPillStyle({
          left: el.offsetLeft,
          width: el.offsetWidth,
          opacity: 1,
        });
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [location.pathname, user]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F5]">
      {/* Floating curvy transparent frosted-glass navbar */}
      <div className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
        <header className="mx-auto h-16 max-w-7xl rounded-full border border-white/25 bg-gradient-to-r from-[#0E4D52]/80 via-[#15595d]/75 to-[#3d6852]/75 text-white shadow-[0_12px_36px_rgba(8,52,56,0.26)] backdrop-blur-xl">
          <div className="flex h-full items-center justify-between gap-2 px-4 lg:gap-4 lg:px-6">
          <Link to="/" className="flex shrink-0 items-center">
            <AnimatedGlobeLogo size={36} showWordmark />
          </Link>

          <nav
            ref={navRef}
            className="relative hidden h-full items-center gap-1 md:flex"
          >
            {/* Pure CSS GPU-composited sliding capsule — never drops frames even when mounting heavy routes */}
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(${pillStyle.left}px, -50%, 0)`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
              }}
              className="pointer-events-none absolute left-0 top-1/2 z-0 h-9 rounded-full border border-white/30 bg-white/15 shadow-[0_0_16px_rgba(255,255,255,0.14)] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            />
            {visibleNav.map((item) => {
              const active = isRouteActive(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  ref={(node) => {
                    itemRefs.current[item.to] = node;
                  }}
                  className={cn(
                    "relative z-10 flex h-9 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-medium transition-colors duration-200 lg:px-3.5 lg:text-sm",
                    active ? "text-white" : "text-white/75 hover:text-white"
                  )}
                >
                  {item.label}
                </NavLink>
              );
            })}
            {user?.role === "ADMIN" && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  cn(
                    "relative z-10 inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors",
                    isActive
                      ? "border border-white/30 bg-white/20 text-white"
                      : "text-[#FDE68A] hover:bg-white/10"
                  )
                }
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </NavLink>
            )}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle dark mode"
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-md transition hover:bg-white/25"
            >
              {darkMode ? <Sun className="h-4 w-4 text-[#FDE68A]" /> : <Moon className="h-4 w-4" />}
            </button>
            {user ? (
              <>
                <Link
                  to="/coins"
                  title="Remaining Trip Coins"
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/30 bg-white/15 px-3.5 text-sm font-semibold tabular-nums text-white backdrop-blur-md transition hover:bg-white/25"
                >
                  <CoinIcon className="h-4 w-4 text-[#FDE68A]" />
                  <span>{user.coinBalance}</span>
                </Link>
                <Link
                  to="/profile"
                  className="flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/10 p-1 pr-1 xl:pr-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20"
                  title={user.name || user.email}
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.name || "Profile"}
                      className="h-7 w-7 rounded-full object-cover ring-1 ring-white/40"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white">
                      <User className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <span className="hidden max-w-[90px] truncate xl:inline">
                    {user.name || user.email.split("@")[0]}
                  </span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full text-white/80 hover:bg-white/10 hover:text-white"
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
                  className="inline-flex h-9 items-center rounded-full border border-white/30 bg-white/15 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
                >
                  Sign in
                </Link>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle dark mode"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white"
            >
              {darkMode ? <Sun className="h-4 w-4 text-[#FDE68A]" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:bg-white/10"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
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
                          ? "border border-white/25 bg-white/15 text-white"
                          : "text-white/85 hover:bg-white/10"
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
                      <CoinIcon className="h-4 w-4 text-[#FDE68A]" />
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
                  <Button
                    asChild
                    className="mt-2 rounded-xl border border-white/25 bg-white/15 text-white hover:bg-white/25"
                  >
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
      </div>

      <main className="min-h-[calc(100vh-4rem)] flex-1">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </main>

      <footer className="relative overflow-hidden bg-[#0E4D52] text-white">
        <div className="h-1.5 w-full bg-[#F5A623]" />
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-12 text-sm text-white/80 sm:flex-row sm:px-6">
          <Link to="/" className="flex items-center">
            <AnimatedGlobeLogo size={34} showWordmark />
          </Link>
          <div className="flex flex-wrap justify-center gap-6">
            <Link to="/plan" className="transition hover:text-[#FDE68A]">Plan a Trip</Link>
            <Link to="/guides" className="transition hover:text-[#FDE68A]">Travel Guides</Link>
            <Link to="/coins" className="transition hover:text-[#FDE68A]">Buy Coins</Link>
            <Link to="/transactions" className="transition hover:text-[#FDE68A]">Transactions</Link>
          </div>
          <p className="text-white/70">&copy; {new Date().getFullYear()} Trip AI</p>
        </div>
      </footer>
    </div>
  );
};

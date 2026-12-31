import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  Compass,
  MapPin,
  Minus,
  Plane,
  Plus,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { CoinPackage } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { CoinIcon } from "@/components/CoinIcon";
import { ThreePlaceImage } from "@/components/ThreePlaceImage";
import { GlassDateRangeCalendar } from "@/components/GlassDateRangeCalendar";

const steps = [
  {
    num: "1",
    title: "Choose Your Destination",
    desc: "Pick route, dates, group size, and budget.",
  },
  {
    num: "2",
    title: "Get a Custom Plan",
    desc: "Day-wise plans, food picks, costs, and maps.",
  },
  {
    num: "3",
    title: "Enjoy Your Trip",
    desc: "Save, navigate, and share with friends.",
  },
];

const destinations = [
  {
    name: "Goa",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Jaipur",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Kerala",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Manali",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

const shortDate = (iso: string) => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const today = new Date().toISOString().split("T")[0];
  const threeDaysLater = new Date(Date.now() + 3 * 86400000)
    .toISOString()
    .split("T")[0];

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(threeDaysLater);
  const [travelers, setTravelers] = useState(2);
  const [openMenu, setOpenMenu] = useState<"dates" | "travelers" | null>(null);
  const barRef = useRef<HTMLFormElement | null>(null);
  const stepsSectionRef = useRef<HTMLDivElement | null>(null);
  const stepsInView = useInView(stepsSectionRef, { once: false, amount: 0.15 });

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const { data: coinPackages = [] } = useQuery({
    queryKey: ["coin-packages-landing"],
    queryFn: async () => {
      const res = await api.get<{ packages: CoinPackage[] }>("/coin-packages");
      return res.data.packages;
    },
  });

  const handleQuickPlan = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (origin.trim()) params.set("origin", origin.trim());
    if (destination.trim()) params.set("destination", destination.trim());
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    if (travelers) params.set("travelers", String(travelers));
    const target = `/plan${params.toString() ? `?${params.toString()}` : ""}`;
    navigate(user ? target : "/login", { state: { from: target } });
  };

  return (
    <div className="bg-[#FAF9F5]">
      {/* ================= FLOATING GLASS HERO BLOCK ================= */}
      <section className="relative overflow-x-clip px-4 pb-10 pt-6 sm:px-6 md:pt-8">
        <div className="pointer-events-none absolute left-10 top-0 h-80 w-80 rounded-full bg-[#0E4D52]/20 blur-3xl" />
        <div className="pointer-events-none absolute right-10 top-10 h-96 w-96 rounded-full bg-[#F5A623]/25 blur-3xl" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto max-w-7xl rounded-[2.75rem] border border-white/25 bg-[#0E4D52] shadow-[0_28px_80px_rgba(14,77,82,0.32)]"
        >
          {/* Clipped background layers so dropdowns can overflow smoothly */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2.75rem]">
            {/* Lighthouse looping video behind the LEFT teal text side only (GPU-promoted for silky Brave scroll) */}
            <div
              className="absolute inset-y-0 left-0 w-full md:w-[64%]"
              style={{ transform: "translateZ(0)", willChange: "transform" }}
            >
              <video
                src="/hero-lighthouse.mp4"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className="h-full w-full object-cover opacity-65"
              />
              {/* Deep teal glass tint so video blends smoothly & text glows cleanly */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0E4D52]/75 via-[#0E4D52]/55 to-[#0E4D52]/80" />
            </div>

            {/* Golden amber curved panel on the RIGHT remains untouched */}
            <div
              className="absolute inset-y-0 right-0 hidden w-[46%] rounded-l-[5rem] bg-[#F5A623] md:block"
              style={{ clipPath: "ellipse(105% 120% at 100% 50%)" }}
            />
            <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#2fa4ab]/25 blur-2xl" />
            <div className="absolute bottom-0 right-24 h-72 w-72 rounded-full bg-[#FDE68A]/25 blur-2xl" />
          </div>

          <div className="relative grid items-center gap-10 px-6 pb-8 pt-12 sm:px-10 md:grid-cols-12 md:pb-10 md:pt-14">
            <div className="md:col-span-6">
              <p className="glass-ray-text inline-block font-hand text-2xl sm:text-3xl">
                Discover
              </p>

              {/* Line 1: "The" + minimal car with spinning wheels at bottom-right */}
              <div className="mt-1 flex items-end gap-2">
                <span className="glass-ray-text font-display text-6xl leading-[0.95] sm:text-7xl md:text-8xl">
                  The
                </span>
                <motion.svg
                  viewBox="0 0 64 30"
                  className="mb-2 h-8 w-14 shrink-0 text-white/95 drop-shadow-[0_0_10px_rgba(253,230,138,0.65)] sm:h-9 sm:w-16"
                  fill="none"
                  animate={{ y: [0, -1.5, 0] }}
                  transition={{ duration: 0.7, repeat: Infinity, ease: "easeInOut" }}
                  aria-hidden="true"
                >
                  {/* Minimal car body */}
                  <path
                    d="M6 20 H56 C58 20 59 18 57 16 L49 12 L42 6 C40 4 38 4 35 4 H21 C18 4 16 5 14 7 L9 13 L5 16 C4 17 4 20 6 20 Z"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <line x1="28" y1="4.5" x2="28" y2="13" stroke="currentColor" strokeWidth="1.6" />
                  <line x1="12" y1="13" x2="48" y2="13" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
                  {/* Spinning front & rear wheels */}
                  <g className="animate-wheel-spin">
                    <circle cx="17" cy="21" r="5" fill="#0E4D52" stroke="currentColor" strokeWidth="2.2" />
                    <line x1="17" y1="16.5" x2="17" y2="25.5" stroke="currentColor" strokeWidth="1.4" />
                    <line x1="12.5" y1="21" x2="21.5" y2="21" stroke="currentColor" strokeWidth="1.4" />
                  </g>
                  <g className="animate-wheel-spin">
                    <circle cx="46" cy="21" r="5" fill="#0E4D52" stroke="currentColor" strokeWidth="2.2" />
                    <line x1="46" y1="16.5" x2="46" y2="25.5" stroke="currentColor" strokeWidth="1.4" />
                    <line x1="41.5" y1="21" x2="50.5" y2="21" stroke="currentColor" strokeWidth="1.4" />
                  </g>
                </motion.svg>
              </div>

              {/* Line 2: "World" + minimal triangular sailboat with flapping sail */}
              <div className="flex items-end gap-2">
                <h1 className="glass-ray-text font-display text-6xl leading-[0.95] sm:text-7xl md:text-8xl">
                  World
                </h1>
                <motion.svg
                  viewBox="0 0 56 46"
                  className="mb-2 h-10 w-12 shrink-0 text-white/95 drop-shadow-[0_0_10px_rgba(253,230,138,0.65)] sm:h-11 sm:w-14"
                  fill="none"
                  animate={{ rotate: [-2.5, 2.5, -2.5], y: [0, -2, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                  aria-hidden="true"
                >
                  {/* Mast */}
                  <line x1="26" y1="6" x2="26" y2="32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  {/* Flapping triangular main sail */}
                  <motion.path
                    d="M26 7 L44 30 L26 30 Z"
                    fill="rgba(255,255,255,0.28)"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    animate={{
                      d: [
                        "M26 7 Q38 18 44 30 L26 30 Z",
                        "M26 7 Q34 20 40 30 L26 30 Z",
                        "M26 7 Q38 18 44 30 L26 30 Z",
                      ],
                    }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  />
                  {/* Small jib sail */}
                  <path
                    d="M24 12 L12 30 L24 30 Z"
                    fill="rgba(253,230,138,0.28)"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  {/* Boat hull */}
                  <path
                    d="M6 32 H48 L42 40 H12 Z"
                    fill="rgba(255,255,255,0.22)"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  {/* Minimal water ripple underneath */}
                  <path
                    d="M4 43 Q16 40 28 43 T52 43"
                    stroke="#FDE68A"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    opacity="0.8"
                  />
                </motion.svg>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-5">
                <div className="relative">
                  <div className="pointer-events-none absolute -inset-2.5 rounded-full bg-white/20 blur-xl" />
                  <span className="btn-red-beam relative">
                    <Link
                      to={user ? "/plan" : "/login"}
                      className="inline-flex h-12 items-center gap-2 border border-white/35 bg-white/20 px-8 text-sm font-bold text-white shadow-lg backdrop-blur-xl transition hover:bg-white/30"
                    >
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </span>
                </div>

                <div className="relative">
                  <div className="pointer-events-none absolute -inset-2 rounded-full bg-[#F5A623]/20 blur-xl" />
                  <span className="btn-red-beam relative">
                    <Link
                      to="/guides"
                      className="inline-flex h-12 items-center gap-2 border border-white/25 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-xl transition hover:bg-white/20"
                    >
                      Explore Guides
                    </Link>
                  </span>
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex justify-center md:col-span-6"
            >
              <div className="glass-panel relative w-full overflow-hidden rounded-[2.6rem] p-3 shadow-[0_24px_60px_rgba(8,52,56,0.35)]">
                <ThreePlaceImage
                  src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=80"
                  alt="Scenic mountain lake travel"
                  className="h-72 w-full sm:h-80 md:h-[340px]"
                />
              </div>
            </motion.div>
          </div>

          {/* Interactive Frosted-Glass Quick Trip Bar (always horizontal queue format + red beam hover on every option) */}
          <div className="relative z-20 px-5 pb-7 sm:px-10 sm:pb-9">
            <form
              ref={barRef}
              onSubmit={handleQuickPlan}
              className="flex flex-nowrap items-center gap-2.5 overflow-x-auto rounded-full border border-white/30 bg-white/15 p-2.5 text-white shadow-[0_12px_36px_rgba(8,52,56,0.28)] backdrop-blur-md [scrollbar-width:none] md:grid md:grid-cols-[1fr_1.15fr_1.15fr_1fr_auto] md:overflow-visible"
            >
              {/* FROM */}
              <span className="btn-red-beam shrink-0">
                <label className="flex h-11 min-w-[140px] items-center gap-2 rounded-full border border-white/25 bg-[#0E4D52]/35 px-4 backdrop-blur-md">
                  <Plane className="h-4 w-4 shrink-0 text-white" />
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="From"
                    className="w-full bg-transparent text-sm font-medium text-white outline-none placeholder:text-white/75"
                  />
                </label>
              </span>

              {/* TO */}
              <span className="btn-red-beam shrink-0">
                <label className="flex h-11 min-w-[165px] items-center gap-2 rounded-full border border-white/25 bg-[#0E4D52]/35 px-4 backdrop-blur-md">
                  <MapPin className="h-4 w-4 shrink-0 text-white" />
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="To (Destination)"
                    className="w-full bg-transparent text-sm font-medium text-white outline-none placeholder:text-white/75"
                  />
                </label>
              </span>

              {/* PICK DATES DROPDOWN */}
              <div className="relative shrink-0">
                <span className="btn-red-beam w-full">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenu((prev) => (prev === "dates" ? null : "dates"))
                    }
                    className="flex h-11 w-full min-w-[160px] items-center gap-2 rounded-full border border-white/25 bg-[#0E4D52]/35 px-4 text-left text-sm font-medium text-white backdrop-blur-md transition hover:bg-[#0E4D52]/50"
                  >
                    <Calendar className="h-4 w-4 shrink-0" />
                    <span className="truncate whitespace-nowrap">
                      {startDate && endDate
                        ? `${shortDate(startDate)} – ${shortDate(endDate)}`
                        : "Pick dates"}
                    </span>
                  </button>
                </span>

                <AnimatePresence>
                  {openMenu === "dates" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-14 z-50"
                    >
                      <GlassDateRangeCalendar
                        startDate={startDate}
                        endDate={endDate}
                        onChange={(s, e) => {
                          setStartDate(s);
                          setEndDate(e);
                        }}
                        onClose={() => setOpenMenu(null)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* TRAVELERS STEPPER DROPDOWN */}
              <div className="relative shrink-0">
                <span className="btn-red-beam w-full">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenu((prev) =>
                        prev === "travelers" ? null : "travelers"
                      )
                    }
                    className="flex h-11 w-full min-w-[140px] items-center gap-2 rounded-full border border-white/25 bg-[#0E4D52]/35 px-4 text-left text-sm font-medium text-white backdrop-blur-md transition hover:bg-[#0E4D52]/50"
                  >
                    <Users className="h-4 w-4 shrink-0" />
                    <span className="truncate whitespace-nowrap">
                      {travelers} {travelers === 1 ? "Traveler" : "Travelers"}
                    </span>
                  </button>
                </span>

                <AnimatePresence>
                  {openMenu === "travelers" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-14 z-50 w-60 rounded-3xl border border-white/40 bg-[#0E4D52]/95 p-4 text-white shadow-2xl backdrop-blur-2xl"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Travelers</span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/15 transition hover:bg-white/25 disabled:opacity-40"
                            disabled={travelers <= 1}
                            aria-label="Decrease travelers"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center font-bold tabular-nums">
                            {travelers}
                          </span>
                          <button
                            type="button"
                            onClick={() => setTravelers((n) => Math.min(25, n + 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/15 transition hover:bg-white/25 disabled:opacity-40"
                            disabled={travelers >= 25}
                            aria-label="Increase travelers"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpenMenu(null)}
                        className="mt-3 h-9 w-full rounded-full bg-white/20 text-xs font-bold text-white transition hover:bg-white/30"
                      >
                        Apply
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* PLAN NOW */}
              <span className="btn-red-beam shrink-0">
                <button
                  type="submit"
                  className="inline-flex h-11 whitespace-nowrap items-center justify-center rounded-full bg-[#083438]/95 px-7 text-sm font-bold text-white transition hover:bg-[#083438]"
                >
                  Plan Now
                </button>
              </span>
            </form>
          </div>
        </motion.div>
      </section>

      {/* ================= EASY STEPS — FLIGHT-REVEALED GLASS PILLS ================= */}
      <section className="relative overflow-x-clip bg-gradient-to-b from-[#FAF9F5] via-[#ebf4f4] to-[#FAF9F5] px-4 py-20 dark:from-[#071b1e] dark:via-[#0b2a2e] dark:to-[#071b1e] sm:px-6">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
            className="text-center"
          >
            <h2 className="font-display text-4xl text-[#0E4D52] sm:text-5xl">
              Easy Steps For Bookings
            </h2>
          </motion.div>

          {/* Logo-style straight-flying plane + undulating hot-air waves revealing all 3 glass pills */}
          <div ref={stepsSectionRef} className="relative mt-14 overflow-x-clip py-6">
            {/* Plane + animated wave exhaust sweeping across & revealing the pills */}
            <motion.div
              className="pointer-events-none absolute left-0 top-1/2 z-20 hidden -translate-y-1/2 md:block"
              initial={{ x: "-6%", opacity: 0 }}
              animate={
                stepsInView
                  ? { x: "105%", opacity: [0, 1, 1, 0] }
                  : { x: "-6%", opacity: 0 }
              }
              transition={{ duration: 2.0, ease: "easeInOut" }}
            >
              <div className="flex items-center">
                <svg viewBox="0 0 90 22" className="mr-[-4px] h-6 w-24 overflow-visible" fill="none">
                  <motion.path
                    d="M0 11 Q11 2 22 11 T44 11 T66 11 T90 11"
                    stroke="#F5A623"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    animate={{
                      d: [
                        "M0 11 Q11 2 22 11 T44 11 T66 11 T90 11",
                        "M0 11 Q11 20 22 11 T44 11 T66 11 T90 11",
                        "M0 11 Q11 2 22 11 T44 11 T66 11 T90 11",
                      ],
                    }}
                    transition={{ duration: 0.65, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <motion.path
                    d="M6 15 Q16 7 26 15 T46 15 T68 13 T90 11.5"
                    stroke="#0E4D52"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.45"
                    animate={{
                      d: [
                        "M6 15 Q16 7 26 15 T46 15 T68 13 T90 11.5",
                        "M6 7 Q16 15 26 7 T46 7 T68 9 T90 10.5",
                        "M6 15 Q16 7 26 15 T46 15 T68 13 T90 11.5",
                      ],
                    }}
                    transition={{ duration: 0.55, repeat: Infinity, ease: "easeInOut" }}
                  />
                </svg>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0E4D52] text-white shadow-[0_0_24px_rgba(245,166,35,0.6)]">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 rotate-90" fill="currentColor">
                    <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                  </svg>
                </span>
              </div>
            </motion.div>

            {/* Clip-path synchronized reveal of all 3 transparent glass pills */}
            <motion.div
              className="relative z-10 grid gap-5 md:grid-cols-3"
              initial={{ clipPath: "inset(0 100% 0 0)" }}
              animate={
                stepsInView
                  ? { clipPath: "inset(0 0% 0 0)" }
                  : { clipPath: "inset(0 100% 0 0)" }
              }
              transition={{ duration: 1.9, ease: "easeInOut" }}
            >
              {steps.map((step) => (
                <div
                  key={step.num}
                  className="flex items-center gap-4 rounded-full border border-[#0E4D52]/15 bg-white/70 px-6 py-5 shadow-[0_14px_38px_rgba(14,77,82,0.1)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/90 hover:shadow-[0_18px_46px_rgba(14,77,82,0.16)] dark:border-white/15 dark:bg-[#0E4D52]/80 dark:hover:bg-[#135d63]/90"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0E4D52] font-display text-2xl text-white shadow-md dark:bg-[#F5A623] dark:text-[#083438]">
                    {step.num}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-sans text-base font-bold text-[#0E4D52] dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#0E4D52]/75 dark:text-white/80">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
            className="on-light-bg mt-12 flex flex-col items-center justify-between gap-4 rounded-[2.25rem] bg-[#F5A623] px-7 py-6 text-center text-[#0E4D52] shadow-lg sm:flex-row sm:rounded-full sm:px-9 sm:py-5 sm:text-left"
          >
            <p className="font-display text-2xl text-[#0E4D52] sm:text-3xl">
              Curated Tours and Custom Trips, Globally
            </p>
            <span className="btn-red-beam shrink-0">
              <Link
                to="/guides"
                style={{ color: "#FFFFFF" }}
                className="inline-flex h-11 items-center rounded-full bg-[#0E4D52] px-7 font-display text-xl tracking-wide text-white transition hover:bg-[#15686F]"
              >
                Discover More
              </Link>
            </span>
          </motion.div>
        </div>
      </section>

      {/* ================= TRENDING DESTINATIONS ================= */}
      <section className="relative overflow-hidden bg-[#0E4D52] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="font-display text-4xl text-white sm:text-5xl">
              Trending Destinations
            </h2>
            <Link
              to="/guides"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-white/90 transition hover:text-[#F5A623]"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {destinations.map((dest, i) => (
              <motion.div
                key={dest.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                custom={i}
                variants={fadeUp}
              >
                <div className="card-white-beam">
                  <Link
                    to="/guides"
                    className="group relative block overflow-hidden rounded-[2.3rem] bg-[#083438] shadow-md"
                  >
                    <ThreePlaceImage
                      src={dest.image}
                      alt={dest.name}
                      className="h-72 w-full"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#083438]/85 via-transparent to-transparent" />
                    <p className="pointer-events-none absolute bottom-5 left-6 font-display text-4xl text-white">
                      {dest.name}
                    </p>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= PRICING / COIN PACKAGES ================= */}
      {coinPackages.length > 0 && (
        <section className="relative overflow-hidden py-24">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1800&q=80')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FAF9F5]/95 via-[#e9f2f2]/80 to-[#0E4D52]/55 dark:from-[#071b1e]/95 dark:via-[#0b2a2e]/85 dark:to-[#071b1e]/90" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center font-display text-4xl text-[#0E4D52] dark:text-white sm:text-5xl">
              Price For Travel The World
            </h2>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {coinPackages.map((pkg, i) => (
                <motion.div
                  key={pkg.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  custom={i}
                  variants={fadeUp}
                  className="glass-card-light flex flex-col justify-between rounded-[2.25rem] p-7 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-sans text-lg font-bold text-[#0E4D52]">
                        {pkg.name}
                      </h3>
                      <span className="font-sans text-2xl font-extrabold text-[#0E4D52]">
                        {formatCurrency(pkg.priceInINR, "INR")}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#0E4D52]/8 px-4 py-2.5 text-sm font-semibold text-[#0E4D52]">
                      <CoinIcon className="h-5 w-5 text-[#0E4D52]" />
                      {pkg.coins} Coins
                    </div>

                    <ul className="mt-5 space-y-2.5 text-sm text-[#0E4D52]/80">
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-[#78C81E]" />
                        {Math.floor(pkg.coins / 50)} complete itineraries
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-[#78C81E]" />
                        Interactive maps & budgets
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-[#78C81E]" />
                        WhatsApp trip sharing
                      </li>
                    </ul>
                  </div>

                  <span className="btn-red-beam mt-7 w-full">
                    <Link
                      to="/coins"
                      className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#0E4D52] text-sm font-bold text-white transition hover:bg-[#15686F]"
                    >
                      Book Now
                    </Link>
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.75rem] border border-white/20 bg-[#0E4D52] px-8 py-14 text-white shadow-[0_24px_60px_rgba(14,77,82,0.28)] sm:px-14">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#F5A623]/25 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-4xl text-white sm:text-5xl">
                Ready for your next escape?
              </h2>
              <p className="mt-3 text-base text-white/80">
                Create a personalized itinerary with maps, food spots, and budgets in
                minutes.
              </p>
            </div>
            <span className="btn-red-beam shrink-0">
              <Link
                to={user ? "/plan" : "/login"}
                className="inline-flex h-12 items-center gap-2 border border-white/30 bg-white/15 px-8 text-sm font-bold text-white backdrop-blur-xl transition hover:bg-white/25"
              >
                <Compass className="h-4 w-4" />
                {user ? "Plan a Trip" : "Get Started"}
              </Link>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

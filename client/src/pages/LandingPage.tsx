import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  Compass,
  MapPin,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { CoinPackage } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { CoinIcon } from "@/components/CoinIcon";
import { ThreePlaceImage } from "@/components/ThreePlaceImage";

const steps = [
  {
    num: "1",
    title: "Choose Your Destination",
    desc: "Pick where you are headed, dates, group size, and your budget.",
  },
  {
    num: "2",
    title: "Get a Custom Plan",
    desc: "Receive day-wise activities, food spots, cost estimates, and maps.",
  },
  {
    num: "3",
    title: "Enjoy Your Trip",
    desc: "Save your itinerary, navigate with maps, and share with friends.",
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

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [destQuery, setDestQuery] = useState("");

  const { data: coinPackages = [] } = useQuery({
    queryKey: ["coin-packages-landing"],
    queryFn: async () => {
      const res = await api.get<{ packages: CoinPackage[] }>("/coin-packages");
      return res.data.packages;
    },
  });

  const handleQuickPlan = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(user ? "/plan" : "/login");
  };

  return (
    <div className="bg-[#FAF9F5]">
      {/* ================= HERO (Reference Teal + Amber Torn Split) ================= */}
      <section className="relative overflow-hidden bg-[#0E4D52] text-white">
        {/* Right-side golden amber organic shape */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] bg-[#F5A623] md:block"
          style={{
            clipPath: "polygon(28% 0, 100% 0, 100% 100%, 0% 100%, 10% 62%, 4% 34%)",
          }}
        />

        {/* Ambient glow orbs */}
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#1d8e96]/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-12 right-24 h-72 w-72 rounded-full bg-[#F5A623]/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-28 pt-14 sm:px-6 md:grid-cols-12 md:pb-32 md:pt-16">
          {/* Left: Clean Single-Color Freehand Title + Ambient Glass Button */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="md:col-span-6"
          >
            <p className="font-hand text-2xl text-white/90 sm:text-3xl">
              Discover
            </p>
            <h1 className="mt-1 font-display text-6xl leading-[0.95] text-white sm:text-7xl md:text-8xl">
              The World
            </h1>

            <div className="mt-10 flex flex-wrap items-center gap-5">
              {/* Ambient glow wrapper + Running red strip border button */}
              <div className="relative">
                <div className="pointer-events-none absolute -inset-2 rounded-full bg-[#78C81E]/35 blur-xl" />
                <span className="btn-red-beam relative">
                  <Link
                    to={user ? "/plan" : "/login"}
                    className="inline-flex h-12 items-center gap-2 bg-[#78C81E] px-8 text-sm font-bold text-[#083438] shadow-lg transition hover:bg-[#86d62b]"
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </span>
              </div>

              <div className="relative">
                <div className="pointer-events-none absolute -inset-2 rounded-full bg-white/15 blur-lg" />
                <span className="btn-red-beam relative">
                  <Link
                    to="/guides"
                    className="glass-panel inline-flex h-12 items-center gap-2 px-7 text-sm font-semibold text-white transition hover:bg-white/25"
                  >
                    Explore Guides
                  </Link>
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right: Scenic Traveler Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex justify-center md:col-span-6"
          >
            {/* Dashed flight arc */}
            <svg
              viewBox="0 0 260 100"
              className="pointer-events-none absolute -left-8 -top-6 hidden h-24 w-60 md:block"
              fill="none"
            >
              <path
                d="M10 80 Q 120 -10 245 35"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeDasharray="6 6"
                opacity="0.7"
              />
            </svg>
            <div className="glass-panel relative overflow-hidden rounded-[2.2rem] p-2.5 shadow-2xl">
              <ThreePlaceImage
                src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=80"
                alt="Scenic mountain lake travel"
                className="h-72 w-full sm:h-80 md:h-[340px]"
              />
            </div>
          </motion.div>
        </div>

        {/* Floating Glass Quick-Start Bar */}
        <div className="relative z-10 mx-auto -mt-16 max-w-4xl px-4 sm:px-6">
          <form
            onSubmit={handleQuickPlan}
            className="glass-card-light grid items-center gap-3 rounded-2xl p-3 text-[#0E4D52] shadow-2xl sm:grid-cols-4 sm:p-4"
          >
            <label className="flex items-center gap-2.5 rounded-xl bg-white/80 px-3.5 py-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-[#0E4D52]" />
              <input
                type="text"
                value={destQuery}
                onChange={(e) => setDestQuery(e.target.value)}
                placeholder="Location"
                className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-[#0E4D52]/50"
              />
            </label>
            <div className="flex items-center gap-2.5 rounded-xl bg-white/80 px-3.5 py-2.5 text-sm text-[#0E4D52]/75">
              <Calendar className="h-4 w-4 shrink-0 text-[#0E4D52]" />
              <span>Pick dates</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-white/80 px-3.5 py-2.5 text-sm text-[#0E4D52]/75">
              <Users className="h-4 w-4 shrink-0 text-[#0E4D52]" />
              <span>Travelers</span>
            </div>
            <span className="btn-red-beam w-full">
              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center bg-[#0E4D52] px-5 text-sm font-bold text-white transition hover:bg-[#15686F]"
              >
                Plan Now
              </button>
            </span>
          </form>
        </div>

        {/* Clean Wave Transition into Cream Canvas */}
        <svg
          viewBox="0 0 1440 70"
          className="-mt-6 block w-full fill-[#FAF9F5]"
          preserveAspectRatio="none"
        >
          <path d="M0,40 C240,85 480,0 720,35 C960,70 1200,5 1440,35 L1440,70 L0,70 Z" />
        </svg>
      </section>

      {/* ================= EASY STEPS (Reference 3-Card Band) ================= */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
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

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              custom={i}
              variants={fadeUp}
              className="glass-card-light rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-xl"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E4D52] font-display text-xl text-white">
                {step.num}
              </span>
              <h3 className="mt-4 font-sans text-lg font-bold text-[#0E4D52]">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#0E4D52]/70">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Amber highlight banner matching reference */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl bg-[#F5A623] px-7 py-6 text-[#0E4D52] shadow-md sm:flex-row"
        >
          <p className="font-display text-3xl text-[#0E4D52] sm:text-4xl">
            Curated Tours and Custom Trips, Globally
          </p>
          <span className="btn-red-beam shrink-0">
            <Link
              to="/guides"
              className="inline-flex h-10 items-center bg-white px-6 text-sm font-bold text-[#0E4D52]"
            >
              Discover More
            </Link>
          </span>
        </motion.div>
      </section>

      {/* ================= TRENDING DESTINATIONS (Freehand Place Names) ================= */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-4xl text-[#0E4D52] sm:text-5xl">
                Trending Destinations
              </h2>
            </div>
            <Link
              to="/guides"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0E4D52] transition hover:text-[#F5A623]"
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
                <Link
                  to="/guides"
                  className="group relative block overflow-hidden rounded-[2.2rem] shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <ThreePlaceImage
                    src={dest.image}
                    alt={dest.name}
                    className="h-72 w-full"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#083438]/85 via-transparent to-transparent" />
                  <p className="pointer-events-none absolute bottom-5 left-5 font-display text-4xl text-white">
                    {dest.name}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= PRICING / COIN PACKAGES (Scenic Glass Cards) ================= */}
      {coinPackages.length > 0 && (
        <section className="relative overflow-hidden py-24">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1800&q=80')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FAF9F5]/95 via-[#e9f2f2]/80 to-[#0E4D52]/55" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center font-display text-4xl text-[#0E4D52] sm:text-5xl">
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
                  className="glass-card-light flex flex-col justify-between rounded-[2rem] p-7 transition hover:-translate-y-1.5 hover:shadow-2xl"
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

                    <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#0E4D52]/5 px-3.5 py-2.5 text-sm font-semibold text-[#0E4D52]">
                      <CoinIcon className="h-5 w-5 text-[#F5A623]" />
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
                      className="inline-flex h-11 w-full items-center justify-center bg-[#78C81E] text-sm font-bold text-[#083438] transition hover:bg-[#86d62b]"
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

      {/* ================= WHY CHOOSE US (Deep Teal Rounded Block) ================= */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0E4D52] px-8 py-14 text-white shadow-xl sm:px-14">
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
                className="inline-flex h-12 items-center gap-2 bg-[#78C81E] px-8 text-sm font-bold text-[#083438]"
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

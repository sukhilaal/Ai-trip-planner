import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Image as ImageIcon,
  MapPin,
  PieChart,
  Route,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

const features = [
  {
    icon: Compass,
    title: "Smart Research",
    desc: "Discover top sights, hidden local gems, authentic food spots, and seasonal advice for your dates.",
  },
  {
    icon: Route,
    title: "Day-Wise Itineraries",
    desc: "Balanced morning, afternoon, and evening plans crafted around your pace and interests.",
  },
  {
    icon: PieChart,
    title: "Clear Budget Breakdown",
    desc: "See estimated daily and category costs, per-person spend, and practical ways to save.",
  },
  {
    icon: MapPin,
    title: "Interactive Maps",
    desc: "Explore every stop on an interactive map with one-tap Google Maps navigation links.",
  },
  {
    icon: ImageIcon,
    title: "Curated Photography",
    desc: "Preview your destination with real, high-resolution travel photography.",
  },
];

const destinations = [
  {
    name: "Goa",
    tag: "Beaches & Culture",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Jaipur",
    tag: "Royal Heritage",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Kerala",
    tag: "Backwaters & Hills",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] },
  }),
};

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center opacity-45"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-teal-950/65 to-teal-950/40" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 md:py-36">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="max-w-3xl"
          >
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
              Your next great journey,{" "}
              <span className="bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent">
                thoughtfully planned.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-200 sm:text-xl">
              Tell us where you want to go, when you travel, and your budget. Get a
              personalized itinerary with maps, estimated costs, and local food picks
              in seconds.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Button
                size="lg"
                variant="accent"
                className="rounded-xl px-7 shadow-lg shadow-orange-950/30 transition hover:-translate-y-0.5"
                asChild
              >
                <Link to={user ? "/plan" : "/login"}>
                  {user ? "Plan a Trip" : "Start Planning Free"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-xl border-white/25 bg-white/10 px-7 text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/20 hover:text-white"
                asChild
              >
                <Link to="/guides">Explore Guides</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* What you get */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold sm:text-4xl">
            Everything you need for an effortless trip
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            From morning coffee spots to sunset viewpoints — organized cleanly in one
            place.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item, i) => (
            <motion.div
              key={item.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              custom={i}
              variants={fadeUp}
            >
              <Card className="h-full border-border/70 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
                <CardContent className="p-7">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-teal-100 text-primary">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Destinations */}
      <section className="bg-muted/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold">Popular Destinations</h2>
              <p className="mt-1.5 text-muted-foreground">
                Browse curated local guide packages or craft a custom itinerary.
              </p>
            </div>
            <Button variant="outline" className="rounded-xl" asChild>
              <Link to="/guides">
                View all packages <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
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
                  className="group relative block overflow-hidden rounded-2xl shadow-sm transition-shadow duration-300 hover:shadow-xl"
                >
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="h-72 w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
                  <div className="absolute bottom-5 left-5 text-white">
                    <p className="text-xs font-medium uppercase tracking-widest text-amber-300">
                      {dest.tag}
                    </p>
                    <p className="mt-0.5 font-display text-2xl font-bold">
                      {dest.name}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 px-6 py-16 text-center text-white shadow-xl sm:px-12">
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Where are you headed next?
            </h2>
            <p className="mt-3 text-base text-teal-100/90 sm:text-lg">
              Sign in with Google and start creating personalized itineraries in
              under a minute.
            </p>
            <Button
              size="lg"
              variant="accent"
              className="mt-8 rounded-xl px-8 shadow-lg transition hover:-translate-y-0.5"
              asChild
            >
              <Link to={user ? "/plan" : "/login"}>
                {user ? "Plan a Trip" : "Get Started"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

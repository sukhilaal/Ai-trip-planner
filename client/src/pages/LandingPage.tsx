import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Compass,
  CreditCard,
  Image as ImageIcon,
  MapPin,
  PieChart,
  Route,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";

const agents = [
  {
    icon: Compass,
    title: "Research Agent",
    desc: "Curates top attractions, local food, seasonal considerations, and practical tips for your exact destination.",
  },
  {
    icon: Route,
    title: "Itinerary Agent",
    desc: "Structures realistic morning, afternoon, and evening schedules organized logically by day.",
  },
  {
    icon: PieChart,
    title: "Budget Agent",
    desc: "Estimates category-wise and daily expenses, per-person cost, and flags over-budget alerts with savings tips.",
  },
  {
    icon: MapPin,
    title: "Map Agent",
    desc: "Resolves coordinates for your stops and renders interactive day-wise markers with Google Maps links.",
  },
  {
    icon: ImageIcon,
    title: "Image Agent",
    desc: "Fetches real destination photography through configured image providers — never fake URLs.",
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

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 text-white">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1800&q=80')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
          <div className="max-w-3xl">
            <Badge className="mb-5 bg-white/15 text-white hover:bg-white/20">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Powered by 5 Specialized LangGraph AI Agents
            </Badge>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl">
              Plan Smarter, Travel Further with{" "}
              <span className="text-amber-300">Trip AI</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-teal-50/90 sm:text-xl">
              Enter your destination, dates, budget, and travel style. Five
              collaborating AI agents research, build your day-wise itinerary,
              analyze costs, map every stop, and curate destination imagery.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button size="lg" variant="accent" asChild>
                <Link to={user ? "/plan" : "/login"}>
                  {user ? "Plan Your Next Trip" : "Get 150 Free Coins"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                asChild
              >
                <Link to="/guides">Explore Travel Guides</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm text-teal-100">
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-amber-300" />
                150 Free Coins on Signup
              </span>
              <span className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-amber-300" />
                50 Coins per AI Trip
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-300" />
                Interactive Maps & Sharing
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Agents */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="mb-3">Multi-Agent Architecture</Badge>
          <h2 className="text-3xl font-bold sm:text-4xl">
            Five AI Specialists Working for Every Trip
          </h2>
          <p className="mt-3 text-muted-foreground">
            Orchestrated via LangGraph with typed shared state, retry policies,
            and execution telemetry.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <Card key={agent.title} className="transition hover:-translate-y-0.5 hover:shadow-md">
              <CardContent className="p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <agent.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold">{agent.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{agent.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Destinations */}
      <section className="bg-muted/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold">Popular Destinations</h2>
              <p className="mt-1 text-muted-foreground">
                Browse curated local travel guides or generate your own custom plan.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/guides">
                View all packages <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {destinations.map((dest) => (
              <Link
                key={dest.name}
                to="/guides"
                className="group relative overflow-hidden rounded-2xl shadow-sm"
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
                    {dest.tag}
                  </p>
                  <p className="font-display text-2xl font-bold">{dest.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Ready to build your next itinerary?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-teal-100">
            Sign in with Google to receive 150 free trip coins — enough to generate
            3 full multi-agent travel plans right away.
          </p>
          <Button size="lg" variant="accent" className="mt-6" asChild>
            <Link to={user ? "/plan" : "/login"}>
              Start Planning Now <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
};

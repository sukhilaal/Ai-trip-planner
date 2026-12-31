---
name: trip-ai-design-system
description: Permanent UI/UX design rules for Trip AI — default dark mode, color palette, New York freehand typography, single-color headings, lighthouse hero video with ray-traced glass text, runway loading screen, water-wave credit capsule, glassmorphism, red/white beam hover animations, 3D globe plane logo, minimal coin icon, and zero clutter benchmarks.
---

# Trip AI Design System (Permanent Rules)

Follow these rules on **every** UI change in Trip AI:

## 1. Theme & Color Palette
- **Default Mode:** Always open in **Dark Mode** by default (`<html lang="en" class="dark">`, `<meta name="color-scheme" content="dark light">`, `localStorage` fallback to dark) across desktop, Android, and iOS browsers. Keep a Sun/Moon toggle in the navbar.
- **Deep Ocean Teal (Primary / Hero / Trending Destinations / Footer):** `#0E4D52` (mid: `#15686F`, dark: `#083438`, deep canvas: `#071b1e`)
- **Golden Amber (Warm Accent / Curved Hero Panel):** `#F5A623` (highlight: `#FDE68A`)
- **Fresh Lime (Action Accent):** `#78C81E`
- **Cream Light Canvas:** `#FAF9F5`
- **No AI-slop dual-color or gradient headings.** Always use single-color text (`#FFFFFF` on dark surfaces, `#0E4D52` on light/amber surfaces). Keep button text explicitly high-contrast (e.g., pure `#FFFFFF` on dark `#0E4D52` pills even inside amber banners).

## 2. Typography (New York Freehand Reference)
- **Display & Place Names:** `Caveat Brush` / `Architects Daughter` for hero title, section headings, `TRIP AI` runway text, `Discover More`, and all destination names (`Goa`, `Jaipur`, `Kerala`, `Manali`).
- **Body & UI Controls:** `Plus Jakarta Sans` / `Inter` for clean readability.

## 3. Animated Brand Logo (`<AnimatedGlobeLogo />`)
- **3D revolving globe** with scrolling continents, spherical radial shading, and glossy highlight.
- **Straight-flying plane** gliding horizontally with **3 undulating animated hot-air exhaust waves** that progressively reveal **`Trip AI`** via synchronized `clipPath`.

## 4. Runway Loading Screen (`<RunwaySplash />`)
- Plays on **every page refresh** with a deliberate calm hold (~`5.5s` before fade-out, plus a `Skip →` button) and soft blur/wind transition into the landing page.
- **Top-down slate tarmac runway** (`#2B364C`), cream double-bar edge markings (`#F3EBC8`), golden dashed centerline (`#F4B83A`).
- **Bold `TRIP AI`** painted on the runway road (`z-10`), revealed behind the **dead-center, slow, smooth** white/teal/coral top-down jet (`z-20`) with dual jet exhaust heat waves.
- **Water-filled credit capsule** underneath with **layered depth**: back teal wave (`z-0`) → typing effect **`Made By Om Aman Srivastava`** (`z-10`) → translucent front overlapping wave (`z-20`).

## 5. Hero Section
- Floating rounded glass container (`rounded-[2.75rem]`) with ambient glow.
- **Left dark-teal side:** Muted looping **lighthouse video** (`/hero-lighthouse.mp4`) behind **ray-traced glass glow** text (`.glass-ray-text` sweeping warm beam) for `Discover` / `The` / `World`.
- Minimal **car with spinning wheels** at bottom-right of `The`.
- Minimal **triangular sailboat with flapping sail** at bottom-right of `World`.
- **Right golden-amber curved panel:** Remains clean with the `<ThreePlaceImage />` lake/mountain boat photo.
- **Interactive horizontal queue trip bar** (never stacked): `From`, `To`, `<GlassDateRangeCalendar />` (interactive range picker with **past dates crossed out & disabled**), `Travelers` (`−` / `+` stepper), and `Plan Now` — all pre-filling `/plan`.

## 6. Glassmorphism, Hover Beams & Three.js Images
- **Floating curvy transparent glass navbar** (`rounded-full`, `bg-gradient-to-r from-[#0E4D52]/80 ... backdrop-blur-xl`), responsive padding so pills never overflow the capsule, transparent glass active pill (`layoutId="activeNavPill"`).
- **Red-beam hover (`.btn-red-beam`):** Running red `#EF4444` border beam on buttons and every pill in the quick trip bar.
- **White-beam hover (`.card-white-beam`):** Running white border beam on Trending Destinations cards over Deep Ocean Teal (`#0E4D52`).
- **Three.js Rounded Images (`<ThreePlaceImage />`):** SDF-rounded WebGL shader that renders once on load and runs `requestAnimationFrame` **only while hovered** (zero idle GPU burn / smooth scrolling).

## 7. Replayable Animations, Smoothness & Zero Jank
- Use `html { scroll-behavior: smooth; scrollbar-gutter: stable; overflow-x: clip; }` and `body { max-width: 100vw; overflow-x: clip; }` to prevent horizontal overflow on mobile.
- Use `useInView` with `once: false` on an **unclipped outer container** for **Easy Steps For Bookings** so the plane-wave reveal replays reliably every time and never stays blank.
- Avoid `AnimatePresence mode="wait"` height collapse; use `min-h-[calc(100vh-4rem)]` and lightweight opacity transitions.
- Payments page (`BuyCoinsPage`) shows a frosted-glass loading screen with progress bar and live `05:00` countdown timer.

## 8. Minimal Coin Icon & Clean Copy
- Use `<CoinIcon />` consistently across the navbar credit balance, wallet, dashboard, profile, and payment cards.
- Zero cluttered tech badges, benchmark strips, or developer jargon in user-facing copy.
- Always keep the **Sign Out** button prominently accessible on `/profile` as well as in the navbar.

## 9. Deployment Conventions
- **Official Live URL:** `https://trip-ai-planner.vercel.app` (`trip-ai-murex-alpha.vercel.app` permanently 301 redirects here).
- **GitHub Repository (Public):** `https://github.com/sukhilaal/Ai-trip-planner`
- Always ignore local `.env` files on Vercel via `.vercelignore`, and push all changes to both GitHub and Vercel.

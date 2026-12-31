---
name: trip-ai-design-system
description: Permanent UI/UX design rules for Trip AI — color palette, New York freehand typography, single-color headings, glassmorphism, red-strip hover buttons, ambient glow, 3D globe plane logo, minimal coin icon, and zero clutter benchmarks.
---

# Trip AI Design System (Permanent Rules)

Follow these rules on EVERY UI change in Trip AI:

## 1. Color Palette (Travel Reference)
- **Deep Ocean Teal (Primary / Hero / Footer):** `#0E4D52` (hover/mid: `#135D63`, dark: `#083438`)
- **Golden Amber (Warm Accent / Split Band):** `#F5A623` (hover: `#E59412`)
- **Fresh Lime (Action Accent):** `#78C81E` (hover: `#66AD15`)
- **Cream Canvas:** `#FAF9F5`
- **Pure Card White:** `#FFFFFF`
- **No AI-slop dual-color or gradient headings.** Always use **single-color text** (`#FFFFFF` on dark surfaces, `#0E4D52` or `#0F172A` on light surfaces).

## 2. Typography (New York Freehand Reference)
- **Display & Place Names:** `Caveat Brush` / `Architects Daughter` (authentic organic hand-drawn brush stroke look for hero title, section headers, and all destination/place names like `Goa`, `Jaipur`, `Kerala`, `Manali`).
- **Body & UI Controls:** `Plus Jakarta Sans` / `Inter` for clean readability.

## 3. Logo
- Use `<AnimatedGlobeLogo />` everywhere the brand logo appears: a 3D-shaded revolving globe with a dotted flight arc and an animated airplane flying along the path.

## 4. Glassmorphism, Ambient Light & Button Hover Beam
- Use frosted blur-glass (`backdrop-blur-xl bg-white/15 border border-white/25`) on hero floating bars, cards over imagery, and primary hero buttons.
- Add subtle soft ambient glow around hero buttons and primary surfaces.
- Hero and primary CTA buttons use `.btn-red-beam`: a **running red strip (`#EF4444`) animated border** on hover.

## 5. Smooth Motion & Zero Layout Shift
- Keep `html { scroll-behavior: smooth; scrollbar-gutter: stable; }`.
- Never allow navbar items to wrap or shift width (`whitespace-nowrap shrink-0`).
- Use Framer Motion `layoutId="activeNavPill"` for sliding active nav tabs and `AnimatePresence` fade/slide transitions between routes.

## 6. Three.js Smooth Rounded Image Boundaries
- Use `<ThreePlaceImage />` for featured destination and hero imagery to render smooth SDF-rounded organic edges with subtle WebGL hover ripple (with automatic graceful `<img>` fallback).

## 7. Minimal Coin Icon & Clean Copy
- Use `<CoinIcon />` (minimal single-line geometric coin mark) consistently across the navbar credit balance, wallet, dashboard, and payment cards.
- **Never** add cluttered tech badges, benchmark strips, or developer jargon (e.g., no "LangGraph", "HMAC-SHA256", "HTTP-only cookies", or marketing badge bars in the hero).

# App Shell & Navigation Specification

**Goal:** Create a consistent mobile-first app shell and navigation system so page content slots directly inside `<main>`.

## Mobile Layout (`390px` Stacking)

```
┌─────────────────────────────────────────┐
│ Mobile Header (Two rows, sticky)        │
│ ┌─────────────────────────────────────┐ │
│ │ [Logo: TvNa] [Login][Register][Lang]│ │
│ ├─────────────────────────────────────┤ │
│ │ [🔍 Search general…           ] [☀] │ │
│ └─────────────────────────────────────┘ │
├─────────────────────────────────────────┤
│ Main Content (scrollable, pb-24)        │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ Hero Promotion Slider (Auto-loop)   │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ Section: Feed          [View All >] │ │
│ │ ┌───────────────┐ ┌───────────────┐ │ │
│ │ │ Feed Card 1   │ │ Feed Card 2   │ │ │
│ │ └───────────────┘ └───────────────┘ │ │
│ │ ┌───────────────┐ ┌───────────────┐ │ │
│ │ │ Feed Card 3   │ │ Feed Card 4   │ │ │
│ │ └───────────────┘ └───────────────┘ │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ Section: Hang Out (Partnered)       │ │
│ │ ┌───────────────┐ ┌───────────────┐ │ │
│ │ │ Place Card 1  │ │ Place Card 2  │ │ │
│ │ └───────────────┘ └───────────────┘ │ │
│ └─────────────────────────────────────┘ │
├─────────────────────────────────────────┤
│ Fixed Bottom Navigation Bar (lg:hidden) │
│ [Home] [Place]  [+]  [Plan]  [Feed]     │
│                  ↑ create post (filled)  │
└─────────────────────────────────────────┘
```

## Desktop Layout (`1280px+`)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Desktop Header (Single unified row, sticky top-0, z-40)                 │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ [Logo]  [Home] [Place] [Plan] [Feed]                                │ │
│ │            [🔍 Search…] [☀] [KM] [+ Create post] [Login] [Register] │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────────────┤
│ Centered Main Container (max-w-7xl, px-4, pb-10)                        │
│                                                                         │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │ Hero Promotion Slider (Looped brand & partner places)           │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │ Section: Feed (Top 4 picks)                 [View All >](/feed) │   │
│   │ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ │   │
│   │ │ Feed Card 1 │ │ Feed Card 2 │ │ Feed Card 3 │ │ Feed Card 4 │ │   │
│   │ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │ Section: Hangout Places (Partnered)        [View All >](/place) │   │
│   │ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ │   │
│   │ │ Place Card 1│ │ Place Card 2│ │ Place Card 3│ │ Place Card 4│ │   │
│   │ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ │   │
│   └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Key Responsive Shell Rules

1. **Navigation Order & Route Parity:**
   - 4 primary destinations: **Home** (`/`), **Place** (`/place`), **Plan** (`/plan`), **Feed** (`/feed`).
   - **Create post is not a destination** — it opens the composer dialog (`design/create-post.md`). On mobile it takes the middle cell of the 5-cell bar, between Place and Plan, as a filled `size-9` rounded square with a `Plus` icon and no text label (the TikTok shape). On desktop it is a filled button in the right-hand header cluster, before the auth controls.
   - `/map` is still a page (Home and place detail link to it) but has **no bar slot**; `NotBuiltPage` resolves its name from a local table rather than `navItems`.
   - Fixed bottom bar on mobile (`lg:hidden`).
   - Promoted directly to the top horizontal header on desktop (`hidden lg:flex`).
   - **Signed out, both entry points open the login dialog** instead of the composer. The buttons are always rendered, so the bar and header never reflow on sign-in.
2. **Header Consolidation:**
   - Mobile: 2 rows (top: Logo + Auth + Lang; bottom: Search input + Theme switch).
   - Desktop: Single consolidated row with brand logo, nav links, search input, theme toggle, language dropdown (`KM` / `EN`), and login/register actions.
3. **Safe Area & Viewport:**
   - Safe-area insets handled on all edges: `pl-[max(1rem,env(safe-area-inset-left))]` and `pb-24` on mobile to clear the fixed bottom nav.
4. **Destination State & Unbuilt Pages Placeholder:**
   - Implemented destinations:
     - `/` (Home): Looped partner & brand hero slider, 4 community feed preview posts, and 4 partner-only hangout cards with "View All" routing.
     - `/place` (Place): Category filtering (All, Visit, Eat, Cafe, Stay), live search, and infinite scroll pagination with Base UI skeleton loaders.
   - Unbuilt / Under-construction destinations:
     - `/feed` (Feed), `/plan` (Plan), and `/map` (Map) (or any route not yet fully designed) route directly to `NotBuiltPage` (`src/components/page/not-built/not-built-page.tsx`).
     - Features: Contextual Lucide icon (`RssIcon` for feed, `CalendarDaysIcon` for plan, `MapIcon` for map), "Under Construction" badge (`កំពុងរៀបចំ` / `Under Construction`), localized title and description, and two CTA buttons: "Back to Home" (`/`) and "Explore Places" (`/place`).

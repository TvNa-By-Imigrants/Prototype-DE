# Community Feed & Post Card (`DE-401`)

**Status:** Design hand-off, implemented as a working prototype. UI/UX only — no backend, no real comment thread or share sheet.
**Files:** `src/components/cards/{feed-card,home-feed-card,post-actions,post-gallery}.tsx`, `src/components/page/feed/{feed-page,post-detail-page}.tsx`, `src/components/page/plan/plan-page.tsx`, `src/data/feed.ts`, `src/App.tsx`, `src/i18n/{en,km}.ts` (`card.*`, `feed.*`), `src/index.css` (`like-pop`).

The reference image the designer supplied was `cadtLerkEyVan.webp` — feed post 1's own photo, not a UI mockup. The takeaway was **photo-led**: the image is the post, and the caption is a sentence underneath it. The photo's red/green palette is deliberately **not** adopted — the repo's tokens stay authoritative (`surface`/`border`/`foreground`/`primary`), and `--rating`, `--success` and `--destructive` keep their reserved meanings.

---

## 1. Feed page (`/feed`)

```
Feed · Fresh picks from the community
(Following) (For You)          ← pill segmented ToggleGroup, active = filled
[All] [Food] [Cafés] [Events] [Volunteer] [Nightlife]   ← outlined filter chips

┌───────────────────────────────────┐  ┌──────────────────┐
│ [avatar] Chayy ✓ · 2h         …   │  │ Your weekend plan│
│ ┌───────────────────────────────┐ │  │ 1. CADT Centre   │
│ │ [Volunteer]   photo 4:3       │ │  │ [View plan]      │
│ └───────────────────────────────┘ │  ├──────────────────┤
│ 1000 bags of smile                │  │ Happening this   │
│ Tv cadt help ke klas tv kom dek … │  │ weekend …        │
│ ┌───────────────────────────────┐ │  ├──────────────────┤
│ │ 📍 CADT Community Centre    › │ │  │ [ map preview ]  │
│ └───────────────────────────────┘ │  │ [Open map]       │
│ ♥ 210  💬 18  ↗   🔖  + Add to Plan│  └──────────────────┘
└───────────────────────────────────┘
```

Desktop: `max-w-6xl` grid of `minmax(0,680px)` + `300px` rail; the rail is `hidden lg:flex`. Phone: one column, `pb-24` to clear the bottom bar.

Both tabs render the same full-width `FeedCard` rows — one post per row, stacked with `gap-4`. Home and the profile grid keep the original compact `HomeFeedCard`; the redesign is scoped to `/feed`. **For You** shows every post; **Following** stands in as posts by verified authors until a follow model exists. The filter chips apply to both tabs.

`FeedCard` is one `rounded-3xl` card with a `ring-1 ring-border` and **no shadow**. The card itself has no padding; each section owns its horizontal padding (`px-[18px]`, media and place link inset `px-3`). `overflow-hidden` keeps the inset media inside the radius. Header is `avatar | name ✓ · 2h | …`, with a verified ring in `primary` plus a `ring-offset-card` gap; the overflow button is a 44×44 icon button with `aria-label="More options"` and a small dropdown. The author row, media and text are **sibling buttons**, never a card wrapping them.

The image tag uses `Badge` with `bg-primary text-primary-foreground`. A post with no image gets a `bg-muted` block and an `ImageIcon` at the same 4:3 ratio. Title is `text-2xl font-semibold leading-tight` with `tracking-tight` **only in English** (Design.md forbids letter-spacing on Khmer); description is `text-[15px] leading-[1.55] text-foreground`.

The place link is an `<a>` with its own `border-border` surface that darkens to `border-primary/50` on hover: a `bg-primary/10` icon tile, bold place name, `Category · Area` meta line and a chevron. It opens the real place detail page via `onOpenPlace`.

## 2. Post detail

```
← Back                                👁 2.4k
┌─────────────────────────────────────────┐
│ [avatar] Chayy ✓           2h ago       │  → profile
│          @chayy                         │
│ ┌─────────────────────────────────────┐ │
│ │        photo 4:3         1/3   │ │ │  ← swipe
│ └─────────────────────────────────────┘ │
│ 1000 bags of smile                      │
│ Tv cadt help ke klas tv kom dek teas …   │
│ 📍 CADT, Chroy Changvar                 │
│ #Community  #Volunteer  #PhnomPenh      │
│ ──────────────────────────────────────  │
│  ♥ 211        💬 18       ↗   🔖  + Plan│
└─────────────────────────────────────────┘
```

A **page**, not a dialog: a reading surface with a long caption and a swipeable gallery should not trap scroll in a phone modal. `hideBottomNav` stays tied to `selectedPlace` only, so the create `+` remains reachable here. The detail view owns the view count in its top meta line; the card footer no longer carries it.

## 3. The three like states

| State | Visual | Semantics |
| :--- | :--- | :--- |
| Unliked | outlined `HeartIcon`, `text-muted-foreground` | `aria-pressed={false}`, `aria-label` = "Like" |
| Liked | `fill-primary text-primary`, count +1 | `aria-pressed={true}`, `aria-label` = "Unlike" |
| Animation | icon scales `1 → 1.35 → 1` over 300ms | keyed by `liked`, so it restarts on every toggle; `motion-reduce:animate-none` |

The filled heart is **`primary` indigo**, never red — red on this repo means `destructive`, and borrowing it for a like would make an error look like a success. The `@keyframes like-pop` lives in `src/index.css` with one `@utility`; no animation dependency was added.

Liked and saved ids live in `Set<string>`s in `App.tsx`, toggled by copy (`new Set(current)`), never mutated in place. Added places live in one `string[]` in the same file. All three are threaded through props like the existing `onNavigate`, so a post liked in the detail view is still liked on the card behind it, on Home and on the profile page.

**Action bar:** two groups, not a `justify-between` spread. Left = heart + count, comment + count, icon-only share; right (pushed with `ml-auto`) = icon-only bookmark and the plan pill. Every button is a real `<button>` with a 44px hit area; heart and bookmark carry `aria-pressed`. Add to Plan is `variant="outline"` with a `+`; once added it becomes `variant="default"` with a check and "In your plan". The ids feed the `/feed` sidebar and the real `/plan` page through the same `togglePlan` / `addToPlan` functions — visiting a place detail and pressing Add to Plan uses the idempotent `addToPlan`, so both entry points write to one store.

## 4. Gallery

`FeedPost.image: string` became `images: string[]` — this resolves open question 1 in `design/create-post.md`. Three posts carry 2–3 photos so the carousel is visible without hunting; the rest carry one.

- **Full:** `overflow-x-auto snap-x snap-mandatory`, one `aspect-[4/3]` slide per screen, active index derived from `scrollLeft / clientWidth`. No arrows, no dot row — the `n/total` pill is the only affordance.
- **Compact:** first photo only, `+N` pill.
- Pill colour is `bg-foreground/60 text-background`, the same pairing `create-post.md` §9 documents for scrims: `text-primary-foreground` would vanish against a near-white `foreground` scrim in dark mode.

## 5. Share & comments

Share is an icon-only button firing the existing `toast.add` pattern from `place-detail-page.tsx` — no `navigator.clipboard`, which throws outside a secure context. The "more" button opens a small dropdown (open post / copy link). Comment opens the post detail; a thread is not in this ticket. Views are gone from the action bar entirely and remain in the detail meta line.

## 6. Copy & tokens

New keys under `card.*` (`moreOptions`, `copyLink`, `save`, `unsave`, `addedToPlan`, `openPlace`, `noImage`) and a `feed.*` section (tabs, plan sidebar, map link, days, and six flat `category*` labels). `TranslationKey` only spans two levels, so category labels are flat (`feed.categoryFood`) and mapped through `feedCategoryKey` in `src/i18n/translations.ts`. Everything else reuses existing keys. Khmer labels stay at 14px and never get `tracking-tight`.

No new colours, no hex, no raw spacing values beyond the requested sizes. Surfaces are `bg-card` with `ring-1 ring-border`; the icon tile, number badge and active pills use `bg-primary/10` / `bg-primary` with `text-primary-foreground`. Dark mode is unchanged — every utility is a semantic token.

## 7. Known limits

- Likes, saves and plan ids are client-only and reset on refresh, consistent with every other prototype state here.
- "Following" is a stand-in (verified authors) until a follow model exists. The "Happening this weekend" rail lists the two curated plans with their durations. The earlier 2-column tile grid was removed — the feed is rows, matching the reviewed design.
- No comment thread, share sheet, double-tap-to-like, or photo reordering.
- The compact Home grid still renders a shorter caption (`line-clamp-2`); the feed itself is always full cards.

# Card Specifications (`Design.md` + shadcn/ui)

Built using **shadcn/ui** with Base UI, semantic tokens, and Tailwind CSS v4.

---

## 1. Place Card (`PlaceCard`)

Compact destination and partner card built from `Card` (`size="sm"`), `AspectRatio` (`16:9`), `Badge`, and `Button`.

### Structure

```
┌─────────────────────────────────────────┐
│ Image Container (AspectRatio 16:9)      │
├─────────────────────────────────────────┤
│ CardHeader                              │
│   Area / Province        ★ 4.8          │
│   Place Name (CardTitle, 2-line max)    │
│                                         │
│ CardContent                             │
│   [Category] [Partner] [24 hours]       │
├─────────────────────────────────────────┤
│ CardFooter (actions)                    │
│   [Go Now]              [Add to Plan]   │
└─────────────────────────────────────────┘
```

### Anatomy & Token Rules

- **Surface & Shape:** `bg-card` (`--surface`), `rounded-xl`, `ring-1 ring-foreground/10` (`--border`), top image flush (`pt-0 overflow-hidden`), compact padding via `size="sm"` (`--card-spacing` 12px).
- **Media Zone:** `AspectRatio` at `16 / 9` (`ratio={16 / 9}`) with `object-cover` and gentle hover scale.
- **Header (`CardHeader`):**
  - Province / area label in `text-muted-foreground` (`text-xs` in English, `text-sm` 14px minimum in Khmer).
  - Rating on the same row (`★ 4.8` in `--rating` / `text-rating`). Omitted when missing.
  - Place title in `CardTitle` (`font-semibold text-foreground line-clamp-2`).
- **Tags (`CardContent`):**
  - Category badge: `<Badge variant="secondary">` (`bg-secondary text-secondary-foreground`).
  - Partner badge: `<Badge variant="outline">` with `border-primary/40 bg-primary/10 text-primary font-medium` (`ដៃគូសហការ` / `Partner`) shown on official partner places.
  - Operating hours badge: `"24 hours"` badge in `--success` (`bg-success/15 text-success`). Omitted when not 24 hours.
- **Actions (`CardFooter`, `mt-auto`, single `flex-row`):**
  - `Go Now` → `<Button variant="outline">` (secondary), `NavigationIcon`.
  - `Add to Plan` → `<Button>` (default, `--primary` fill), `CalendarPlusIcon` — primary action.
  - Both are `flex-1` in one row. Labels are `hidden sm:inline` (icon-only on mobile 2-col grids).

---

## 2. Feed Card (`FeedCard`)

Community discovery card showcasing traveler posts, tips, and photo stories. This is the **full-width card used only on `/feed`**; Home and the profile grid use the original compact `HomeFeedCard` (avatar row, `+N` photo badge, clamped title/description, muted location line, thumbs-up/comment/share footer). See `design/feed.md` for the full feed and post-detail layouts.

### Structure

```
┌─────────────────────────────────────────┐
│ Header         [avatar] Name ✓ · 2h  … │
│ ┌─────────────────────────────────────┐ │
│ │ [Category]          photo 4:3      │ │
│ └─────────────────────────────────────┘ │
│ Title (24px)                            │
│ Description (15px, foreground)          │
│ ┌─────────────────────────────────────┐ │
│ │ 📍 Place name   / Category · Area  › │ │
│ └─────────────────────────────────────┘ │
│ ♥ 210  💬 18  ↗    🔖  + Add to Plan   │
└─────────────────────────────────────────┘
```

### Anatomy & Token Rules

- **Surface & Shape:** `bg-card`, `rounded-3xl` (~24px), `ring-1 ring-border` and **no shadow**. `overflow-hidden`; the card itself has no padding — the header and text use `px-[18px]`, media and place link use `px-3` (12px inset).
- **Media Zone:** plain 4:3 `object-cover` image, own `rounded-2xl`, `Badge` tag at top-left (`bg-primary text-primary-foreground`). No image → `bg-muted` placeholder with `ImageIcon`. Every feed tab uses this same full card; the carousel lives only in the post detail (`PostGallery`).
- **Author Row:** `Avatar` with `AvatarFallback`, `size-11`; verified users get `ring-2 ring-primary ring-offset-2 ring-offset-card`. Name, `BadgeCheckIcon` and `· 2h` are inline in muted text. The overflow button is 44×44 with `aria-label="More options"`. Author, media and text are sibling buttons.
- **Typography:** title `text-2xl font-semibold leading-tight` (`tracking-tight` in English only); description `text-[15px] leading-[1.55] text-foreground`.
- **Place Link:** `<a>` with `border-border` → `hover:border-primary/50`, `rounded-2xl`, a `bg-primary/10 text-primary` 44px icon tile, bold name and a muted `Category · Area` meta line, chevron on the right. Opens the place detail page.
- **Interaction Bar (`CardFooter`):** engagement left (`HeartIcon` + count, `MessageCircleIcon` + count, icon-only share), personal actions right (`ml-auto`, icon-only bookmark + plan pill). All 44px tall, toggles with `aria-pressed`. Views are only in the detail meta line.

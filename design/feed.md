# Tovna24 (ទៅណា២៤) — Social Feed & Post Comment Modal Spec

## 1. Overview & Layout Goals
A Facebook-inspired 3-column desktop layout (collapsing gracefully on tablet/mobile) tailored for **Tovna24** using the `Design.md` token system, typography rules, and `shadcn/ui` components.

### Key Structural Decisions
- **Left Column (`300px`, sticky):** Replaces traditional navigation with **Urgent Notifications (ដំណឹងបន្ទាន់)** and **Latest News (ព័ត៌មានថ្មីៗ)** so the page feels immediately active and informative upon load.
- **Center Column (Fluid, `minmax(0, 1fr)`):** Displays **feed/place cards only**. The "What's on your mind?" post composer and Stories carousel are completely removed.
- **Right Column (`240px`, sticky, `xl` screens):** Intentionally empty reserved structural slot (`aria-hidden="true"`) to keep the center feed balanced and leave clean real estate for future widgets.
- **Post Detail & Comment Modal (`Dialog`):** Clicking the comment icon/count (or post caption) opens the full post in a centered modal popup (`surface-raised`) with a scrollable comment thread and a sticky bottom comment input bar.

---

## 2. ASCII Wireframes

### A. Desktop 3-Column Feed Layout (`>= 1280px`, `max-width: 1200px` centered)
```text
+---------------------------------------------------------------------------------------------------+
| [ ២៤ ទៅណា២៤ ]   [ 🔍 ស្វែងរកទីកន្លែង... / Search places         ]        [ 🌐 ភាសាខ្មែរ v ] [ 🌙 ] |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  +---------------------------+  +---------------------------------------------+  +-------------+  |
|  | (!) ដំណឹងបន្ទាន់ • Urgent [2]|  | [២៤] Tovna24 Editorial • ទៅណា២៤             |  |             |  |
|  | +-----------------------+ |  |      សៀមរាប • Siem Reap • 1h                |  |             |  |
|  | | ផ្លូវជាតិលេខ ៤ កំពុងជួសជុល| |  |                                             |  |             |  |
|  | | សូមប្រុងប្រយ័ត្នចរាចរណ៍...  | |  | ទស្សនាភាពអស្ចារ្យនៃស្នាមញញឹមបាយ័ននាពេលព្រឹក... |  |  (Empty    |  |
|  | | 15m ago               | |  |                                             |  |   Reserved  |  |
|  | +-----------------------+ |  | +-----------------------------------------+ |  |   Slot)     |  |
|  | +-----------------------+ |  | |                                         | |  |             |  |
|  | | ការជូនដំណឹងអាកាសធាតុ   | |  | |            [ 4:3 Place Photo ]          | |  |             |  |
|  | | ភ្លៀងធ្លាក់ខ្លាំងនៅតំបន់... | |  | |                                         | |  |             |  |
|  | | 1h ago                | |  | +-----------------------------------------+ |  |             |  |
|  | +-----------------------+ |  |                                             |  |             |  |
|  +---------------------------+  | [ កន្លែងដើរលេង • Visit ]           ★ 4.9    |  |             |  |
|                                 | ប្រាសាទបាយ័ន • Bayon Temple                  |  |             |  |
|  +---------------------------+  | 📍 Angkor Thom, Krong Siem Reap             |  |             |  |
|  | [📰] ព័ត៌មានថ្មីៗ • News    |  | ------------------------------------------- |  |             |  |
|  | [ព្រឹត្តិការណ៍]       2h ago|  | [ ♥ 128 ]   [ 💬 24 ]              [ 👁 1.4k ] |  |             |  |
|  | ពិព័រណ៍ម្ហូបអាហារខ្មែរនៅកោះពេជ្រ|  +---------------------------------------------+  |             |  |
|  | ------------------------- |                                                 |             |  |
|  | [ទេសចរណ៍]          5h ago|  +---------------------------------------------+  |             |  |
|  | តំបន់អេកូទេសចរណ៍ថ្មីចំនួន ៥ |  | [២៤] Phnom Penh Food Guide    [ 24 hours ]  |  |             |  |
|  | នៅខេត្តមណ្ឌលគិរី...         |  |      ភ្នំពេញ • Phnom Penh • 3h              |  |             |  |
|  +---------------------------+  | ...                                         |  |             |  |
|                                 +---------------------------------------------+  |             |
+---------------------------------------------------------------------------------------------------+
```

### B. Responsive Breakpoints (`Tablet < 1280px` & `Mobile < 1024px`)
```text
Tablet (1024px - 1279px):                 Mobile (< 1024px):
+------------------------------------+    +------------------------------------+
| Header                             |    | Header (Compact Search Icon)       |
+------------------------------------+    +------------------------------------+
| +--------------+ +---------------+ |    | +--------------------------------+ |
| | Left Rail    | | Center Feed   | |    | | Urgent & News (Collapsible/Top)  | |
| | (300px)      | | (Fluid)       | |    | +--------------------------------+ |
| | - Urgent     | | - Post Card 1 | |    | +--------------------------------+ |
| | - News       | | - Post Card 2 | |    | | Post Card 1 (Full Width)         | |
| +--------------+ +---------------+ |    | | - 4:3 Photo                      | |
| (Right Rail Hidden)                |    | | - Place Meta & Actions           | |
+------------------------------------+    | +--------------------------------+ |
                                          +------------------------------------+
```

### C. Centered Post & Comment Popup Modal (`shadcn Dialog`)
Triggered when clicking the **Comment button (`💬 24`)** on any feed card.
```text
      Overlay Backdrop: rgba(27, 29, 46, 0.55) / Dark: rgba(24, 25, 26, 0.75)
   +-----------------------------------------------------------------------+
   |  ប្រកាសរបស់ Tovna24 Editorial • Post Details                     [ X ]  |  <- Sticky Modal Header
   +-----------------------------------------------------------------------+
   |  [២៤] Tovna24 Editorial • ទៅណា២៤                                      |  ^
   |       សៀមរាប • Siem Reap • 1h                                          |  |
   |                                                                       |  |
   |  ទស្សនាភាពអស្ចារ្យនៃស្នាមញញឹមបាយ័ននាពេលព្រឹកព្រលឹម ជាមួយខ្យល់អាកាសបរិសុទ្ធ...    |  |
   |                                                                       |  |
   |  +-----------------------------------------------------------------+  |  |
   |  |                                                                 |  |  |
   |  |                       [ 4:3 Place Photo ]                       |  |  | Scrollable
   |  |                                                                 |  |  | Body Area
   |  +-----------------------------------------------------------------+  |  | (`max-h-[85vh]`)
   |                                                                       |  |
   |  [ កន្លែងដើរលេង • Visit ]                                    ★ 4.9    |  |
   |  ប្រាសាទបាយ័ន • Bayon Temple                                          |  |
   |  📍 Angkor Thom, Krong Siem Reap                                      |  |
   |  -------------------------------------------------------------------  |  |
   |  [ ♥ 128 Likes ]   [ 💬 24 Comments ]                      [ 👁 1.4k ] |  |
   |  -------------------------------------------------------------------  |  |
   |                                                                       |  |
   |  មតិយោបល់ • Comments (24)                                             |  |
   |                                                                       |  |
   |  [ ស ]  សុខា វណ្ណា • Sokha Vanna                                42m   |  |
   |        +-----------------------------------------------------------+  |  |
   |        | ទេសភាពស្អាតណាស់បង! ពេលព្រឹកខ្យល់ត្រជាក់ស្រួលដើរលេងមែនទែន។     |  |  |
   |        +-----------------------------------------------------------+  |  |
   |        Like • Reply                                                   |  |
   |                                                                       |  |
   |  [ L ]  Lina Chen                                               18m   |  |
   |        +-----------------------------------------------------------+  |  |
   |        | Highly recommend going before 7:30 AM to beat the crowd!  |  |  |
   |        +-----------------------------------------------------------+  |  |
   |        Like • Reply                                                   |  |
   +-----------------------------------------------------------------------+
   |  [ អ្នក ]  [ សរសេរមតិយោបល់... / Write a comment...         ] [ ផ្ញើ / Post ]|  <- Sticky Footer Input
   +-----------------------------------------------------------------------+
```

---

## 3. Component & Interaction Specifications

### 1. Header (`sticky top-0 z-50`)
- **Surface:** `--surface` (`#F8F8FE` light / `#242526` dark) with `1px` bottom `--border`.
- **Elements:**
  - **Brand Logo:** `២៤ ទៅណា២៤` (`20px`, weight `600`, `--primary`).
  - **Search Input:** `--surface` fill, `1px` `--border`, `8px` radius, `2px` `--primary` ring on focus.
  - **Language Switcher (`DropdownMenu`):** Switches UI labels between `ភាសាខ្មែរ`, `English`, and `中文`.
  - **Theme Toggle (`Button`):** Toggles `data-theme="light"` and `data-theme="dark"` on `:root`.

### 2. Left Sidebar: Urgent Notifications & News (`300px`)
- **Urgent Notifications Card (`ដំណឹងបន្ទាន់ • Urgent`):**
  - Header features `AlertCircle` icon (`--danger`) and a pill count badge (`999px` radius, `--danger` text/border).
  - Individual alert items sit inside `--bg` sub-containers (`8px` radius, `1px` `--border`) with titles in `--danger` (`14px`, weight `600`) and body copy in `--text` (`14px`, line-height `1.7`).
- **Latest News Card (`ព័ត៌មានថ្មីៗ • News`):**
  - Header features `Newspaper` icon (`--primary`).
  - News items separated by `1px` `--border` dividers. Each displays a category pill (`--primary-tint` bg, `--primary-strong` text, `14px` minimum for Khmer) and timestamp (`12px` English/numbers only, `--text-muted`).

### 3. Center Feed: Place & Social Cards
- **No Composer / No Stories:** Feed starts immediately at the top of the center column.
- **Card Styling:**
  - `--surface` background, `1px` `--border`, `12px` radius.
  - Light mode shadow: `0 1px 3px rgba(27,29,46,0.08)` (`0 3px 8px rgba(27,29,46,0.12)` on hover).
  - Dark mode shadow: `none` (depth via `--surface` `#242526` over `--bg` `#18191A`).
- **Card Anatomy:**
  1. **Author Row:** Avatar badge (`--primary-tint`), author name (`16px`, weight `600`), province & timestamp (`14px` / `12px`, `--text-muted`), and conditional `"24 hours"` badge (`--success` fill, `--on-primary` text — hidden if data is missing).
  2. **Caption:** `16px`, weight `400`, line-height `1.7`, `--text`.
  3. **Media:** `aspect-[4/3]` full-bleed container bordered top/bottom by `--border`.
  4. **Place Details:** Category tag (`--primary-tint`), conditional star rating (`--rating` star icon — hidden if missing), place title (`h3`, `20px`, weight `600`, line-height `1.5`), and address (`14px`, `--text-muted`).
  5. **Action Footer:** Like toggle (`--primary` when active), **Comment trigger button** (opens the centered Post Modal), and View counter (`--text-muted`).

### 4. Centered Post & Comment Modal (`shadcn Dialog`)
- **Trigger:** Clicking the comment button (`💬`) on any feed card sets `activePostId` and opens the modal.
- **Dimensions & Surface:**
  - Centered in viewport (`max-w-[680px] w-[95vw] max-h-[85vh] flex flex-col`).
  - Uses `--surface-raised` (`#F8F8FE` light / `#3A3B3C` dark) with `12px` radius and `1px` `--border`.
- **Scroll Behavior:**
  - **Header (Fixed):** Shows post author title and a `44px` accessible close (`X`) button.
  - **Body (`overflow-y-auto flex-1`):** Renders the full post (author, caption, `4:3` image, place metadata, like/view stats) followed by the **Comments List**.
  - **Comment Bubbles:** Each comment renders an avatar circle (`--primary-tint`), commenter name (`14px`, weight `600`), timestamp (`12px`, `--text-muted`), and a comment bubble (`--bg` fill, `12px` radius, `14px` text at `1.7` line-height).
  - **Footer Input (Fixed at Bottom):**
    - Contains a text input (`--surface` bg, `1px` `--border`, `8px` radius, `14px` minimum font size so Khmer script never clips) and a primary submit button (`--primary-button` fill, `--on-primary` text, `44px` height, `8px` radius).
    - Submitting appends the new comment immediately to the post's comment array, increments the feed card's comment counter, and auto-scrolls to the newest comment.

---

## 4. Design System Guardrails (`Design.md` Compliance)
1. **No Pure Black or White:** Never use `#FFFFFF` or `#000000` anywhere (including modal overlays, button text, or badges). Always use `--on-primary` (`#F8F8FE`) for light text on primary/success buttons.
2. **Font Weights:** Only `400` (Regular), `500` (Medium), and `600` (Semibold) are permitted. Do not use `font-bold` (`700+`).
3. **Khmer Typography Safety:**
   - Minimum font size for any string containing Khmer characters is `14px` (`12px` is strictly restricted to English labels and numeric counts).
   - Headings and titles containing Khmer use `leading-[1.5]` or `leading-[1.6]` to prevent upper/lower diacritic clipping.
   - Never apply `letter-spacing` or `uppercase` to Khmer text, and avoid fixed widths on text containers.
4. **Primary Color Usage:** Use `--primary-strong` (`#4A58D8` light / `#8C98F8` dark) for small links/tags, reserving `--primary` (`#5C6BF3`) for icons, active states, and large brand elements.
```

You can save this directly as `tovna24_feed_spec.md` alongside your `Design.md` so any component or developer implementing the feed and comment modal follows the exact layout, ASCII structure, and token constraints. Would you like me to also update the React code to include the working comment modal popup?
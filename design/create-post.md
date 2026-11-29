# Create Post — Composer Modal (`DE-402`)

**Status:** Design hand-off, implemented as a working prototype.
**Form:** a **modal dialog**, not a route. Two entry points, both always visible: the **filled `+` in the middle of the mobile bottom bar** and a **Create post button in the desktop header** (`nav.tsx` / `header.tsx` → `AppShell` → `App.tsx`). It works from every page and needs no new chrome. Tapping while signed out opens the auth dialog instead — the signed-in avatar dropdown no longer carries a Create post item.
**Files:** `src/components/page/create-post/{create-post-dialog.tsx,photos.ts,types.ts,photos.check.ts}`, `src/i18n/{en,km}.ts` (`createPost.*`), `src/components/shell/{header,app-shell}.tsx`, `src/App.tsx`.
**Scope:** UI/UX only. No upload endpoint, no persistence — submit shows a success toast and closes.

---

## 1. Layout

Follows `design/auth.md` exactly: one narrow card on desktop, a full-screen sheet under `sm`.

| | Desktop (`sm`+) | Mobile (`< sm`) |
| :--- | :--- | :--- |
| Container | `max-w-[560px]`, `rounded-2xl`, `border`, `bg-card` | `w-screen`, `h-dvh`, `rounded-none`, `border-0` |
| Padding | `p-6` | `p-4` |
| Body | scrolls (`overflow-y-auto`) | scrolls |
| Footer | one row: `[🖼] [📍]` · spacer · counter · Cancel · Post | the same row; the two icon buttons are the only fixed width, so the spacer absorbs the squeeze |
| State strip | `hidden sm:grid` | never rendered |

The card is wider than auth's 460 because a single photo is rendered full-width.

```
┌───────────────────────────────────────────────────────────────┐
│ (avatar)  Create post                                     ✕   │
│           (Public)                                             │
│                                                                │
│  What's worth seeing, eating or staying at?                    │
│  …                                                             │
│  (multi-line, no border, autofocus — the placeholder is the    │
│   label, so nothing else sits above it)                        │
│                                                                │
│  ┌──────────────────┐  ┌──────────────────┐                    │
│  │      img      ✕  │  │      img      ✕  │   ← only if photos │
│  └──────────────────┘  └──────────────────┘                    │
│  (📍 BKK1 · Tsutaya Bookstore ✕)          ← only if tagged      │
│                                                                │
├───────────────────────────────────────────────────────────────┤
│ [🖼] [📍]                          425/500  [Cancel] [Post]    │
├───────────────────────────────────────────────────────────────┤
│ Default · Text · Photos · Uploading · Bad file · Location      │  design-review only
└───────────────────────────────────────────────────────────────┘
```

**The resting state is a text box and two icons.** The photo and location `Field`s are not rendered at all until they hold something — an empty `Field` still costs a `FieldGroup` gap, which is exactly the dead air the restyle removed. Everything else — drop zone, photo grid, location chip, counter, place search — appears only when it holds something. Labels, hints and empty boxes are gone; see §2.

## 2. Why no labels

The first build was a labelled form: `Caption` + counter, `Photos` + hint, `Location` + button, plus a subtitle and a dashed drop zone on load. Read cold, it looked like a settings panel, and there was no focal point — eleven pieces of chrome around one text box, three of them empty containers.

Every large composer does the opposite:

| | Labels | Photo entry | Location | Counter |
| :--- | :--- | :--- | :--- | :--- |
| **Facebook** | none — placeholder is the label | icon in a toolbar row | toolbar icon → chip | hidden until near the limit |
| **X** | none — large placeholder | icon row, bottom-left | toolbar icon | ring around the Post button, near the limit |
| **Instagram** | none | icon | separate screen | hidden until you type |
| **LinkedIn** | none | icon | chip | hidden; audience pill instead |
| **Threads** | none | icon | toolbar | small, near the limit |
| **Reddit** | title only (posts have kinds) | Text / Image / Link tabs | — | hidden |

Three rules come out of that table, and this screen follows all three:

1. **The placeholder is the label.** `bodyPlaceholder` carries the question the composer is asking, so no `FieldLabel` sits above the textarea.
2. **Actions are icons in one row at the bottom, next to the submit.** Photos and location are buttons, not labelled sections. Their content appears inline in the body once it exists.
3. **Chrome appears on demand.** No empty drop zone, no `0/500`, no `Add location` row at rest.

**What is kept despite the pattern:** the avatar, the audience pill and the visible `Cancel`. Instagram and X drop Cancel because a tap outside closes the sheet; here the draft is real typed text, and `auth.md` already establishes an explicit Cancel in dialogs.

**The brief's "empty upload area"** is still built (§4) — it is just one tap away, inside the photo section. The photo toolbar button is the empty state; the dashed zone is what opening it looks like.

## 3. The six states

Every state is reachable from the state strip at the foot of the card (desktop only) — it seeds the state so a reviewer never has to type or pick a file.

| # | State | Strip chip | What it shows |
| :--- | :--- | :--- | :--- |
| 1 | **Default** | Default | Empty borderless textarea with placeholder, two toolbar icons, no counter, no location row |
| 2 | **Text entered** | Text + count | Seeded caption over 350 chars, so the counter is visible; past 500 it turns red |
| 3 | **Photos ready** | Photos | Photo section open: one photo full-width, two or more in a 2-up grid, each with a ✕ |
| 4 | **Uploading** | Uploading | Tiles dimmed under a `foreground/45` scrim, spinner + "Uploading…"; ✕ disabled; submit disabled |
| 5 | **Invalid format** | Bad file | Section opens, red line under the zone: "That file isn't supported. Use PNG, JPG or WebP." Tile is never added |
| 6 | **Location tagged** | Location | Chip under the text + ✕; the search box is the open state of the location toolbar button |

## 4. Image upload area

- **Two shapes, one component.** `photos` is `Photo[] = { id, src, uploading }`. Real picks are `URL.createObjectURL(file)` with `uploading: true`; seeded preview photos are plain `/assets/*.webp` paths. Nothing branches on the source.
- **The section is collapsed until the photo toolbar button is pressed.** It then stays open for the rest of the draft, so removing the last photo returns it to the dashed zone instead of closing under the user.
- **Empty state** is a dashed `border-input` zone wrapping a native `<button>`: icon in a `secondary` circle, "Drag photos here", "or click to choose from your device". The button is keyboard-native, so no ARIA gymnastics — and the hidden file input is `tabIndex={-1}` so it is not a second invisible stop in the tab order.
- **Picking** drives a hidden `<input type="file" multiple accept="image/png,image/jpeg,image/webp">`; the input's value resets after every pick so the same file can be chosen twice.
- **Drag handlers live on the scroll area, not the zone.** The zone is collapsed by default, so a listener on it would miss a drop that happened while it was closed — and a file dropped anywhere in a sheet with no `preventDefault` makes the browser navigate to that image, destroying the draft. Dragging anywhere in the body tints it `bg-primary/5`; a drop opens the photo section first, so the photos or the error always land somewhere visible.
- **The zone is a wrapper around both shapes**, with a transparent border that becomes `border-dashed border-input` when empty — a class swap that keeps the box the same size.
- **Previews keep their own shape.** One photo is `w-full max-h-72 object-cover` — full width, cropped only vertically, so it dominates the sheet like a post should. Two or more are `grid-cols-2` square tiles in the same order. ✕ sits top-right as `variant="secondary" size="icon-xs"` with `aria-label`.
- **Removal** is immediate and revokes the object URL. URLs are also tracked in a ref and revoked on unmount and on reset — otherwise every pick leaks a blob for the life of the tab.
- **Cap** is 4, enforced by one pure function (`photos.ts → addPhotos`) that reads the **current** list, so two fast drops cannot both pass the check. The setter also clamps, because the rule only sees the list from the current render.
- **Rule is testable.** `photos.check.ts` holds the assertions (empty pick, bad type, cap counting, full list, initial status, unique ids). The repo has no test runner, so run it by hand — the command is in the file header, and a broken rule throws.

## 5. Validation

| State | Trigger | Treatment |
| :--- | :--- | :--- |
| Empty submit | No caption and no photo | `data-invalid` on the Field + `FieldError` under the textarea + one toast ("Nothing to post yet") |
| Over the limit | Caption longer than 500 | Counter turns red, `FieldError` + toast. The textarea is **not** hard-capped |
| Near the limit | Caption over 350 | Counter appears (it is hidden below that) |
| Unsupported file | `file.type` not in the allowlist | Section opens, `FieldError` under the zone, tile never added |
| Too many photos | More than 4 at once | Same line, `errTooMany` |
| Uploading | Any tile `uploading` | Submit `disabled`, no error state |
| Submitting | Valid submit | Label "Posting…", `disabled` |

Three deliberate deviations from `design/auth.md`:

1. **Inline errors are not `hidden sm:block` here.** The brief asks for a visible invalid-format message, and the file error replaces a helper line rather than adding height, so it costs a phone nothing. The caption error stays inline too, for the same reason.
2. **The file error is driven by state, not by a submit attempt** — it fires the moment a bad file is dropped, because that is when the user needs it.
3. **The caption is soft-capped, not hard-capped.** An earlier version had `maxLength={500}` *and* turned the counter red at 500, so the number went red at the exact limit that was legal and the red could never mean anything else. `maxLength` is gone: past 500 the counter turns red and submit is refused with its own message. That also unblocks the Khmer counting problem below.

Only one toast per failed submit; the caption error clears on the next keystroke; the file error clears on the next successful pick.

## 6. Location tagging

No `Popover`, `Command` or `Select` — a disclosure inside the dialog:

1. the `MapPin` toolbar icon →
2. inline `Input` + a `max-h-40` scrolling list of `places`, filtered on `name`, `nameKm` and `area` →
3. picking writes the place **name** into a `secondary` chip with a ✕, and closes the search.

Untagged, there is no location row at all — no label, no empty button. Re-clicking the icon while tagged reopens the search; the ✕ on the chip clears it.

This keeps one floating layer on screen (the dialog itself), which matters on a phone where a popover anchored to a scrolled row is fragile. Cost: the list is not a combobox, so there is no `role="listbox"` — acceptable for a prototype, listed as an open question below.

**Enter picks the first match, it does not submit.** The search box sits inside the post `<form>`, so without a guard, typing a place and pressing Enter — what everyone does in a search field — would publish the post.

## 7. Shared sheet class

The full-screen-on-mobile class string lives once, as `dialogSheetClass` exported from `src/components/ui/dialog.tsx`, and is used by the auth, edit-profile and create-post dialogs. Previously it was copied three times, so a change to phone behaviour could silently apply to one dialog and not the others.

## 8. Copy (km / en)

All strings under `createPost.*` in `src/i18n/en.ts` and `src/i18n/km.ts` — 31 keys, both languages complete. The counter uses `t("createPost.bodyCount").replace("{count}", …)`, matching `place-page.tsx`. Khmer: the counter shows Khmer numerals in its `/៥០០` half only, because the count half is a live changing number; `audience` and the two toolbar `aria-label`s have no letter-spacing or uppercase. The subtitle, section labels and file hint were deleted with the restyle — the placeholder now carries the prompt.

## 9. Tokens used

No new colours, no hex. `foreground`/`muted-foreground` for the borderless textarea (border and ring removed, so only the placeholder colour marks it), `primary` + `text-primary-foreground` for the submit (the theme has no `primary-button` / `on-primary` utilities — see `auth.md` §6), `secondary` / `secondary-foreground` for the upload icon circle, the audience pill, the location chip and the ✕ buttons, `destructive` for both error lines, `border-input` for the dashed zone, `border` for the dialog edge and footer rule, `muted` / `muted-foreground` for the placeholder, the counter and the state strip, `foreground/45` scrim on uploading tiles — the label on that scrim is `text-background`, not `text-primary-foreground`, because in dark mode `foreground` is near-white and both the scrim and the white label would vanish. Radius: `rounded-2xl` dialog, `rounded-xl` drop zone, `rounded-lg` tiles, inputs and buttons. The location search input stays 44px (`h-11`) because it sits under a thumb; the footer uses shadcn's default button heights, since the row now holds five controls.

## 10. Open questions for build

1. ~~**`FeedPost.image` is a single string.**~~ **Resolved by DE-401:** now `FeedPost.images: string[]`, and the card/detail views render a swipeable gallery (`design/feed.md` §4).
2. ~~**No destination page.**~~ **Resolved by DE-401:** `/feed` now renders `FeedPage` and cards open `PostDetailPage`. Wiring a newly created post into `feedPosts` is still future work — submit remains toast-only by design.
3. **No upload endpoint.** The 900ms tile timer stands in for the upload response; real progress would need `XMLHttpRequest.upload.onprogress` (or a per-file state machine).
4. **Character counting is UTF-16 `.length`.** Khmer combining marks are counted per code unit, so a visually short Khmer caption can hit 500 early. The hard cap is gone, but real product should count graphemes (`Intl.Segmenter`) so the number matches what the user sees.
5. **Location list is a plain list, not a combobox** — no `role="listbox"`, no arrow-key navigation. Upgrade to `Popover` + `Command` when places become a network search.
6. **The state strip is a review aid.** Delete it with `previewStates`, `applyPreview`, `seedPhotos`, `seedBody` and `seedLongBody` when the real uploader lands — about 45 lines plus six i18n keys. Its labels are 11px, which is below the Khmer minimum — acceptable only because it is dev-only and desktop-only (same trade `auth.md` §3 already makes).
7. **Draft loss.** Closing the dialog discards the caption and photos with no confirm. If drafts matter, add a "Discard?" step on a non-empty close.
8. **Keyboard + footer.** The footer is not sticky inside the scroll area; with a phone keyboard open the submit button may need a short scroll — same behaviour as the existing auth and edit-profile dialogs.
9. **The audience pill is static.** "Public" is text, not a selector: a real privacy control needs a model (`Public` / `Friends` / `Only me`) and a feed that can hide posts. Out of scope here, but the pill implies it exists.
10. **No emoji or sticker button.** The toolbar has photos and location only; a picker is a dependency and nothing in the brief asks for it.

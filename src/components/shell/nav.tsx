import {
  CalendarDaysIcon,
  HouseIcon,
  MapPinIcon,
  PlusIcon,
  RssIcon,
  type LucideIcon,
} from "lucide-react"

import { useLanguage, type TranslationKey } from "@/i18n"
import { cn } from "cn"

export type NavItem = {
  labelKey: TranslationKey
  href: string
  icon: LucideIcon
}

/**
 * The four primary destinations: Home, Place, Plan, Feed.
 * `/map` is still a page, but it no longer has a bar slot — the middle of the
 * bar is the create-post button.
 */
export const navItems: NavItem[] = [
  { labelKey: "nav.home", href: "/", icon: HouseIcon },
  { labelKey: "nav.place", href: "/place", icon: MapPinIcon },
  { labelKey: "nav.plan", href: "/plan", icon: CalendarDaysIcon },
  { labelKey: "nav.feed", href: "/feed", icon: RssIcon },
]

export type NavProps = {
  /** href of the current page; drives the active state. */
  active?: string
  onActiveChange?: (href: string) => void
  className?: string
}

/** Desktop top navigation (promoted from the mobile bottom bar). */
export function NavLinks({ active, onActiveChange, className }: NavProps) {
  const { t } = useLanguage()

  return (
    <nav aria-label="Primary" className={cn("flex items-center gap-1", className)}>
      {navItems.map((item) => {
        const isActive = item.href === active
        return (
          <a
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            onClick={(event) => {
              // No router yet — keep the prototype on one page.
              event.preventDefault()
              onActiveChange?.(item.href)
            }}
            className={cn(
              "border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              isActive &&
                "border-primary text-secondary-foreground hover:text-secondary-foreground"
            )}
          >
            {t(item.labelKey)}
          </a>
        )
      })}
    </nav>
  )
}

/**
 * Mobile bottom navigation bar (fixed; hidden from `lg` up).
 * Note: Design.md requires a 14px (`text-sm`) minimum for Khmer text;
 * English can use 12px (`text-xs`).
 */
export function BottomNav({
  active,
  onActiveChange,
  onCreatePost,
  className,
}: NavProps & { onCreatePost?: () => void }) {
  const { language, t } = useLanguage()

  const renderLink = (item: NavItem) => {
    const isActive = item.href === active
    const Icon = item.icon
    return (
      <a
        key={item.href}
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        onClick={(event) => {
          // No router yet — keep the prototype on one page.
          event.preventDefault()
          onActiveChange?.(item.href)
        }}
        className={cn(
          "flex flex-col items-center gap-1 py-2 font-medium text-muted-foreground transition-colors hover:text-foreground",
          language === "km" ? "text-sm" : "text-xs",
          isActive && "text-secondary-foreground hover:text-secondary-foreground"
        )}
      >
        <Icon className={cn("size-5", isActive && "text-primary")} />
        <span className="truncate">{t(item.labelKey)}</span>
      </a>
    )
  }

  return (
    <nav
      aria-label="Mobile"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card lg:hidden",
        className
      )}
    >
      <div className="grid grid-cols-5 px-2 pb-[env(safe-area-inset-bottom)]">
        {navItems.slice(0, 2).map(renderLink)}
        <div className="flex items-center justify-center py-2">
          {/* The plus sits in the middle cell instead of a fifth destination. */}
          <button
            type="button"
            aria-label={t("createPost.title")}
            onClick={onCreatePost}
            className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <PlusIcon className="size-5" />
          </button>
        </div>
        {navItems.slice(2).map(renderLink)}
      </div>
    </nav>
  )
}

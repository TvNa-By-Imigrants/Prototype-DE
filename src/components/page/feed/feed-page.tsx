import { useState } from "react"
import { CalendarDaysIcon, MapIcon } from "lucide-react"

import { FeedCard } from "@/components/cards"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group"
import {
  curatedPlans,
  feedPosts,
  getPlaceById,
  type FeedFilter,
  type FeedPost,
  type PlaceItem,
} from "@/data"
import { feedCategoryKey, useLanguage } from "@/i18n"

import { SectionHeader } from "../home/section-header"

export type FeedPageProps = {
  likedIds?: ReadonlySet<string>
  savedIds?: ReadonlySet<string>
  planPlaceIds?: readonly string[]
  onToggleLike?: (id: string) => void
  onToggleSave?: (id: string) => void
  onTogglePlan?: (placeId: string) => void
  onOpenAuthor?: (handle: string) => void
  onOpenPost?: (post: FeedPost) => void
  onOpenPlace?: (place: PlaceItem) => void
  onNavigate?: (href: string) => void
}

type FeedTab = "following" | "forYou"
const filters: FeedFilter[] = [
  "all",
  "food",
  "cafe",
  "events",
  "volunteer",
  "nightlife",
]

const pillClass =
  "h-9 rounded-full px-4 text-sm aria-pressed:border-primary! aria-pressed:bg-primary! aria-pressed:text-primary-foreground!"

/** The community feed: photo-led cards, with a plan/sidebar rail on desktop. */
export function FeedPage({
  likedIds,
  savedIds,
  planPlaceIds,
  onToggleLike,
  onToggleSave,
  onTogglePlan,
  onOpenAuthor,
  onOpenPost,
  onOpenPlace,
  onNavigate,
}: FeedPageProps) {
  const { language, t } = useLanguage()
  const [tab, setTab] = useState<FeedTab>("forYou")
  const [filter, setFilter] = useState<FeedFilter>("all")

  const filtered = feedPosts.filter((post) => {
    const matchesCategory = filter === "all" || post.category === filter
    // No follow model exists yet; verified authors stand in for "Following".
    const matchesTab = tab === "forYou" || post.author.verified === true
    return matchesCategory && matchesTab
  })

  const plannedPlaces = (planPlaceIds ?? [])
    .map((id) => getPlaceById(id))
    .filter((place): place is PlaceItem => !!place)

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 pb-24 lg:grid-cols-[minmax(0,680px)_300px] lg:pb-8">
      <div className="flex min-w-0 flex-col gap-4">
        <SectionHeader
          title={t("discovery.feedTitle")}
          subtitle={t("discovery.feedSubtitle")}
        />

        <ToggleGroup
          value={[tab]}
          onValueChange={(value) => {
            if (value[0] === "following" || value[0] === "forYou") {
              setTab(value[0])
            }
          }}
          className="w-fit rounded-full bg-muted p-1"
        >
          <ToggleGroupItem value="following" className={pillClass}>
            {t("feed.following")}
          </ToggleGroupItem>
          <ToggleGroupItem value="forYou" className={pillClass}>
            {t("feed.forYou")}
          </ToggleGroupItem>
        </ToggleGroup>

        <div className="no-scrollbar -mx-4 overflow-x-auto px-4">
          <ToggleGroup
            variant="outline"
            value={[filter]}
            onValueChange={(value) => {
              if (filters.includes(value[0] as FeedFilter)) {
                setFilter(value[0] as FeedFilter)
              }
            }}
            className="flex-wrap"
          >
            {filters.map((item) => (
              <ToggleGroupItem
                key={item}
                value={item}
                className={pillClass}
              >
                {t(feedCategoryKey[item])}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {filtered.length === 0 ? null : (
          <div className="flex flex-col gap-4">
            {filtered.map((post) => (
              <FeedCard
                key={post.id}
                post={post}
                full
                liked={likedIds?.has(post.id)}
                saved={savedIds?.has(post.id)}
                inPlan={planPlaceIds?.includes(post.placeId)}
                onToggleLike={onToggleLike}
                onToggleSave={onToggleSave}
                onTogglePlan={onTogglePlan}
                onOpenAuthor={onOpenAuthor}
                onOpenPost={onOpenPost}
                onOpenPlace={onOpenPlace}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop-only rail; on phones the feed owns the whole width. */}
      <aside className="hidden flex-col gap-4 lg:flex">
        <Card>
          <CardContent className="flex flex-col gap-3">
            <h2 className="text-base font-semibold text-foreground">
              {t("feed.yourPlan")}
            </h2>
            <Separator />
            {plannedPlaces.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("feed.emptyPlan")}</p>
            ) : (
              <ol className="flex flex-col gap-2">
                {plannedPlaces.map((place, index) => (
                  <li key={place.id} className="flex items-start gap-2 text-sm">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground">
                        {place.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {place.category} · {place.area}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => onNavigate?.("/plan")}
            >
              <CalendarDaysIcon data-icon="inline-start" />
              {t("feed.viewPlan")}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-3">
            <h2 className="text-base font-semibold text-foreground">
              {t("feed.happening")}
            </h2>
            <Separator />
            {curatedPlans.slice(0, 2).map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => onNavigate?.("/plan")}
                className="flex flex-col gap-0.5 rounded-lg text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="text-sm font-medium text-foreground">
                  {language === "km" ? plan.titleKm : plan.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t("feed.days").replace("{count}", String(plan.durationDays))}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-3">
            <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-muted text-muted-foreground ring-1 ring-border">
              <MapIcon aria-hidden="true" className="size-8" />
              <span className="sr-only">{t("feed.mapHint")}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => onNavigate?.("/map")}
            >
              <MapIcon data-icon="inline-start" />
              {t("feed.openMap")}
            </Button>
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}

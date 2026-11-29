import { ChevronRightIcon, MapPinIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { getPlaceById, type PlaceItem } from "@/data"
import { useLanguage } from "@/i18n"

import { SectionHeader } from "../home/section-header"

export type PlanPageProps = {
  placeIds: readonly string[]
  onNavigate?: (href: string) => void
  onOpenPlace?: (place: PlaceItem) => void
}

/**
 * The destination for Add to Plan. Places come from the same `planPlaceIds`
 * state the feed card and sidebar write to, so an added place shows up here.
 */
export function PlanPage({ placeIds, onNavigate, onOpenPlace }: PlanPageProps) {
  const { t } = useLanguage()

  const places = placeIds
    .map((id) => getPlaceById(id))
    .filter((place): place is PlaceItem => !!place)

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 pb-24 lg:pb-8">
      <SectionHeader title={t("feed.yourPlan")} />

      {places.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-3">
            <p className="text-sm text-muted-foreground">{t("feed.emptyPlan")}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate?.("/feed")}
            >
              {t("nav.feed")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ol className="flex flex-col gap-3">
          {places.map((place, index) => (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => onOpenPlace?.(place)}
                className="flex w-full items-center gap-3 rounded-2xl border border-border p-3 text-left transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {index + 1}
                </span>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MapPinIcon aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-foreground">
                    {place.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {place.category} · {place.area}
                  </span>
                </span>
                <ChevronRightIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

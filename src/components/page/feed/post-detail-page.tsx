import { ArrowLeftIcon, BadgeCheckIcon, EyeIcon, MapPinIcon } from "lucide-react"

import { PostActions, PostGallery } from "@/components/cards"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { FeedPost } from "@/data"
import { useLanguage } from "@/i18n"
import { formatCount } from "@/lib/utils"

export type PostDetailPageProps = {
  post: FeedPost
  liked?: boolean
  saved?: boolean
  inPlan?: boolean
  onToggleLike?: (id: string) => void
  onToggleSave?: (id: string) => void
  onTogglePlan?: (placeId: string) => void
  onBack: () => void
  onOpenAuthor?: (handle: string) => void
}

/**
 * One post, full width. A page rather than a dialog: it is a reading surface
 * with a swipeable gallery, and the bottom bar stays visible so the composer
 * stays reachable — unlike the place detail, which has its own fixed CTA bar.
 */
export function PostDetailPage({
  post,
  liked,
  saved,
  inPlan,
  onToggleLike,
  onToggleSave,
  onTogglePlan,
  onBack,
  onOpenAuthor,
}: PostDetailPageProps) {
  const { t } = useLanguage()

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 pb-24 lg:pb-8">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="-ml-2 gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          <span>{t("placeDetail.back")}</span>
        </Button>

        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <EyeIcon aria-hidden="true" className="size-3.5" />
          {formatCount(post.stats.views)}
        </span>
      </div>

      <Card className="gap-3 pt-0">
        <CardContent className="flex items-center justify-between gap-3 pt-(--card-spacing)">
          <button
            type="button"
            onClick={() => post.author.handle && onOpenAuthor?.(post.author.handle)}
            className="flex min-w-0 items-center gap-2.5 rounded-full text-left transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {post.author.avatar ? (
              <img
                src={post.author.avatar}
                alt=""
                className="size-11 shrink-0 rounded-full object-cover ring-1 ring-border"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
              >
                {post.author.name.charAt(0)}
              </span>
            )}
            <span className="flex min-w-0 flex-col">
              <span className="flex items-center gap-1 text-sm font-medium text-foreground">
                <span className="truncate">{post.author.name}</span>
                {post.author.verified ? (
                  <BadgeCheckIcon
                    aria-label={t("card.verified")}
                    className="size-4 shrink-0 text-primary"
                  />
                ) : null}
              </span>
              {post.author.handle ? (
                <span className="truncate text-xs text-muted-foreground">
                  {post.author.handle}
                </span>
              ) : null}
            </span>
          </button>

          {post.timestamp ? (
            <span className="shrink-0 text-xs text-muted-foreground">
              {post.timestamp}
            </span>
          ) : null}
        </CardContent>

        <PostGallery images={post.images} title={post.title} />

        <CardContent className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold text-foreground">{post.title}</h1>
          <p className="text-sm leading-relaxed text-card-foreground">
            {post.description}
          </p>

          {post.location ? (
            <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <MapPinIcon aria-hidden="true" className="size-3.5 shrink-0" />
              {post.location}
            </p>
          ) : null}

          {post.tags?.length ? (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </CardContent>

        <div className="border-t border-border/60 p-1">
          <PostActions
            post={post}
            liked={liked}
            saved={saved}
            inPlan={inPlan}
            onToggleLike={onToggleLike}
            onToggleSave={onToggleSave}
            onTogglePlan={onTogglePlan}
            className="w-full"
          />
        </div>
      </Card>
    </div>
  )
}

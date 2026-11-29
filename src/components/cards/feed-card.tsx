import {
  BadgeCheckIcon,
  ChevronRightIcon,
  ImageIcon,
  MapPinIcon,
  MoreHorizontalIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "@/components/ui/toast"
import { getPlaceById, type FeedPost, type PlaceItem } from "@/data"
import { feedCategoryKey, useLanguage } from "@/i18n"
import { cn } from "cn"

import { PostActions } from "./post-actions"

export type FeedCardProps = {
  post: FeedPost
  className?: string
  /** Compact variant is used by the small Home / profile grid. */
  full?: boolean
  liked?: boolean
  saved?: boolean
  inPlan?: boolean
  onToggleLike?: (id: string) => void
  onToggleSave?: (id: string) => void
  onTogglePlan?: (placeId: string) => void
  /** Opens the author's public profile. */
  onOpenAuthor?: (handle: string) => void
  /** Opens the post detail view. */
  onOpenPost?: (post: FeedPost) => void
  /** Opens the linked place's detail page. */
  onOpenPlace?: (place: PlaceItem) => void
}

/**
 * Photo-led community post. Sections own their padding; the card itself has
 * none, so the inset media and the full-bleed footer both respect the radius.
 */
export function FeedCard({
  post,
  className,
  full = true,
  liked,
  saved,
  inPlan,
  onToggleLike,
  onToggleSave,
  onTogglePlan,
  onOpenAuthor,
  onOpenPost,
  onOpenPlace,
}: FeedCardProps) {
  const { language, t } = useLanguage()
  const place = getPlaceById(post.placeId)
  const authorHandle = post.author.handle?.replace(/^@/, "")

  const author = (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar
        className={cn(
          "size-11",
          post.author.verified &&
            "ring-2 ring-primary ring-offset-2 ring-offset-card"
        )}
      >
        <AvatarImage src={post.author.avatar} alt="" />
        <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
        <span className="truncate text-sm font-semibold text-foreground">
          {post.author.name}
        </span>
        {post.author.verified ? (
          <BadgeCheckIcon
            aria-label={t("card.verified")}
            className="size-4 shrink-0 text-primary"
          />
        ) : null}
        <span aria-hidden="true" className="text-muted-foreground">
          ·
        </span>
        {post.timestamp ? (
          <span className="text-sm text-muted-foreground">{post.timestamp}</span>
        ) : null}
      </span>
    </span>
  )

  return (
    <Card
      className={cn(
        "gap-0 overflow-hidden rounded-3xl py-0 ring-1 ring-border",
        className
      )}
    >
      {/* 1. Header — author + inline timestamp, then the overflow button. */}
      <div className="flex items-center gap-2 px-[18px] py-4">
        {authorHandle && onOpenAuthor ? (
          <button
            type="button"
            onClick={() => onOpenAuthor(authorHandle)}
            className="flex min-w-0 flex-1 rounded-full text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {author}
          </button>
        ) : (
          <div className="min-w-0 flex-1">{author}</div>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("card.moreOptions")}
                className="size-11 text-muted-foreground"
              />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onOpenPost?.(post)}>
                {t("card.openPost").replace("{title}", post.title)}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  toast.add({
                    type: "success",
                    title: t("card.shareCopied"),
                    description: post.title,
                  })
                }
              >
                {t("card.copyLink")}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 2. Media — inset 12px, own 16px radius, category tag on top-left. */}
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={() => onOpenPost?.(post)}
          aria-label={t("card.openPost").replace("{title}", post.title)}
          className="block w-full rounded-2xl text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
            {post.images.length > 0 ? (
              <img
                src={post.images[0]}
                alt={post.title}
                loading="lazy"
                className="size-full object-cover"
              />
            ) : (
              <span className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
                <ImageIcon aria-hidden="true" className="size-8" />
                <span className="text-sm">{t("card.noImage")}</span>
              </span>
            )}
            <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
              {t(feedCategoryKey[post.category])}
            </Badge>
          </div>
        </button>
      </div>

      {/* 3. Text — foreground body copy, not pale grey. */}
      <div className="px-[18px] pb-4">
        <button
          type="button"
          onClick={() => onOpenPost?.(post)}
          className="flex w-full flex-col gap-1 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <CardTitle
            className={cn(
              "text-2xl leading-tight font-semibold",
              full ? undefined : "text-lg",
              language === "en" && "tracking-tight"
            )}
          >
            {post.title}
          </CardTitle>
          <CardDescription
            className={cn(
              "text-[15px] leading-[1.55] text-foreground",
              full ? undefined : "line-clamp-2"
            )}
          >
            {post.description}
          </CardDescription>
        </button>
      </div>

      {/* 4. Place link — the primary destination inside a post. */}
      {place ? (
        <div className="px-3 pb-3">
          <a
            href={`/place/${place.id}`}
            aria-label={t("card.openPlace").replace("{name}", place.name)}
            onClick={(event) => {
              if (!onOpenPlace) return
              event.preventDefault()
              onOpenPlace(place)
            }}
            className="flex items-center gap-3 rounded-2xl border border-border p-3 transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MapPinIcon aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-foreground">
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
          </a>
        </div>
      ) : null}

      {/* 5. Actions — engagement left, personal actions pushed right. */}
      <CardFooter className="mt-0 border-t border-border/60 bg-transparent px-[18px] py-2">
        <PostActions
          post={post}
          liked={liked}
          saved={saved}
          inPlan={inPlan}
          onToggleLike={onToggleLike}
          onToggleSave={onToggleSave}
          onTogglePlan={onTogglePlan}
          onOpenPost={() => onOpenPost?.(post)}
          className="w-full"
        />
      </CardFooter>
    </Card>
  )
}

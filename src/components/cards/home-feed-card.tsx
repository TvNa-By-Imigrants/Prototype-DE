import {
  BadgeCheckIcon,
  MapPinIcon,
  MessageCircleIcon,
  Share2Icon,
  ThumbsUpIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import type { FeedPost } from "@/data"
import { useLanguage } from "@/i18n"
import { cn } from "cn"
import { formatCount } from "@/lib/utils"

import { PostGallery } from "./post-gallery"

export type HomeFeedCardProps = {
  post: FeedPost
  className?: string
  liked?: boolean
  onToggleLike?: (id: string) => void
  onOpenAuthor?: (handle: string) => void
  onOpenPost?: (post: FeedPost) => void
}

/**
 * The original compact discovery card, kept for the Home grid and the profile
 * posts grid. The redesigned full-width card is used only on `/feed`.
 */
export function HomeFeedCard({
  post,
  className,
  liked,
  onToggleLike,
  onOpenAuthor,
  onOpenPost,
}: HomeFeedCardProps) {
  const { t } = useLanguage()
  const authorHandle = post.author.handle?.replace(/^@/, "")

  const authorContent = (
    <>
      {post.author.avatar ? (
        <img
          src={post.author.avatar}
          alt=""
          className="size-7 shrink-0 rounded-full object-cover ring-1 ring-border"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
        >
          {post.author.name.charAt(0)}
        </span>
      )}
      <span className="truncate text-sm font-medium text-foreground">
        {post.author.name}
      </span>
      {post.author.verified ? (
        <BadgeCheckIcon
          aria-label={t("card.verified")}
          className="size-4 shrink-0 text-primary"
        />
      ) : null}
    </>
  )

  const authorRow =
    authorHandle && onOpenAuthor ? (
      <button
        type="button"
        onClick={() => onOpenAuthor(authorHandle)}
        className="flex w-fit max-w-full items-center gap-2 rounded-full text-left transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {authorContent}
      </button>
    ) : (
      <div className="flex max-w-full items-center gap-2">{authorContent}</div>
    )

  return (
    <Card className={cn("h-full gap-3 pt-0", className)}>
      <CardHeader className="flex items-center justify-between gap-3 pt-(--card-spacing)">
        <div className="min-w-0">{authorRow}</div>
        {post.timestamp ? (
          <span className="shrink-0 text-xs text-muted-foreground">
            {post.timestamp}
          </span>
        ) : null}
      </CardHeader>

      <button
        type="button"
        onClick={() => onOpenPost?.(post)}
        aria-label={t("card.openPost").replace("{title}", post.title)}
        className="flex min-w-0 flex-col text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <PostGallery
          images={post.images}
          title={post.title}
          variant="compact"
        />
        <div className="flex flex-col gap-1 px-(--card-spacing) pt-(--card-spacing)">
          <CardTitle className="line-clamp-2">{post.title}</CardTitle>
          <CardDescription className="line-clamp-2">
            {post.description}
          </CardDescription>
          {post.location ? (
            <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <MapPinIcon aria-hidden="true" className="size-3.5 shrink-0" />
              {post.location}
            </p>
          ) : null}
        </div>
      </button>

      <CardFooter className="mt-auto gap-1 bg-transparent p-1 pt-0">
        <Button
          variant="ghost"
          size="lg"
          aria-pressed={liked}
          aria-label={liked ? t("card.unlike") : t("card.like")}
          onClick={() => onToggleLike?.(post.id)}
          className={cn(
            "flex-1 justify-center gap-1.5 text-xs text-muted-foreground",
            liked && "text-primary hover:text-primary"
          )}
        >
          <ThumbsUpIcon
            aria-hidden="true"
            className={cn(liked && "fill-primary")}
          />
          {formatCount(post.stats.likes + (liked ? 1 : 0))}
        </Button>
        <Button
          variant="ghost"
          size="lg"
          aria-label={t("card.comments")}
          onClick={() => onOpenPost?.(post)}
          className="flex-1 justify-center gap-1.5 text-xs text-muted-foreground"
        >
          <MessageCircleIcon aria-hidden="true" />
          {formatCount(post.stats.comments)}
        </Button>
        <Button
          variant="ghost"
          size="lg"
          aria-label={t("card.share")}
          onClick={() =>
            toast.add({
              type: "success",
              title: t("card.shareCopied"),
              description: post.title,
            })
          }
          className="flex-1 justify-center gap-1.5 text-xs text-muted-foreground"
        >
          <Share2Icon aria-hidden="true" />
        </Button>
      </CardFooter>
    </Card>
  )
}

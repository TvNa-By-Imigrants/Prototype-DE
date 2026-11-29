import {
  BookmarkIcon,
  CheckIcon,
  HeartIcon,
  MessageCircleIcon,
  PlusIcon,
  Share2Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import type { FeedPost } from "@/data"
import { useLanguage } from "@/i18n"
import { cn } from "cn"
import { formatCount } from "@/lib/utils"

export type PostActionsProps = {
  post: FeedPost
  liked?: boolean
  saved?: boolean
  inPlan?: boolean
  onToggleLike?: (id: string) => void
  onToggleSave?: (id: string) => void
  onTogglePlan?: (placeId: string) => void
  /** Comments are a prototype stand-in: they open the post detail. */
  onOpenPost?: () => void
  className?: string
}

/**
 * Two groups, not a justify-between spread: engagement on the left, the
 * personal actions on the right. Every control is a real button with a 44px
 * hit area; toggles carry `aria-pressed`.
 */
export function PostActions({
  post,
  liked = false,
  saved = false,
  inPlan = false,
  onToggleLike,
  onToggleSave,
  onTogglePlan,
  onOpenPost,
  className,
}: PostActionsProps) {
  const { t } = useLanguage()
  const likes = post.stats.likes + (liked ? 1 : 0)

  const share = () => {
    // Same toast pattern as place detail; the clipboard API is unsafe here.
    toast.add({
      type: "success",
      title: t("card.shareCopied"),
      description: post.title,
    })
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center gap-0.5">
        <Button
          variant="ghost"
          aria-pressed={liked}
          aria-label={liked ? t("card.unlike") : t("card.like")}
          onClick={() => onToggleLike?.(post.id)}
          className={cn(
            "h-11 gap-1.5 px-2 text-xs text-muted-foreground",
            liked && "text-primary hover:text-primary"
          )}
        >
          <HeartIcon
            key={String(liked)}
            data-icon="inline-start"
            className={cn(
              liked
                ? "animate-like-pop fill-primary motion-reduce:animate-none"
                : "animate-none fill-none"
            )}
          />
          {formatCount(likes)}
        </Button>

        <Button
          variant="ghost"
          aria-label={t("card.comments")}
          onClick={onOpenPost}
          className="h-11 gap-1.5 px-2 text-xs text-muted-foreground"
        >
          <MessageCircleIcon data-icon="inline-start" />
          {formatCount(post.stats.comments)}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          aria-label={t("card.share")}
          onClick={share}
          className="size-11 text-muted-foreground"
        >
          <Share2Icon />
        </Button>
      </div>

      <div className="ml-auto flex items-center gap-0.5">
        <Button
          variant="ghost"
          size="icon"
          aria-pressed={saved}
          aria-label={saved ? t("card.unsave") : t("card.save")}
          onClick={() => onToggleSave?.(post.id)}
          className={cn(
            "size-11 text-muted-foreground",
            saved && "text-primary hover:text-primary"
          )}
        >
          <BookmarkIcon className={cn(saved && "fill-primary")} />
        </Button>

        <Button
          variant={inPlan ? "default" : "outline"}
          onClick={() => onTogglePlan?.(post.placeId)}
          className="h-11 rounded-full px-3 text-xs"
        >
          {inPlan ? (
            <CheckIcon data-icon="inline-start" />
          ) : (
            <PlusIcon data-icon="inline-start" />
          )}
          <span>
            {inPlan ? t("card.addedToPlan") : t("card.addToPlan")}
          </span>
        </Button>
      </div>
    </div>
  )
}

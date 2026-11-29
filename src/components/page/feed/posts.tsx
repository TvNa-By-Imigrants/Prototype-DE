import { useEffect, useRef, useState, type FormEvent } from "react"
import {
  BadgeCheckIcon,
  EyeIcon,
  HeartIcon,
  MapPinIcon,
  MessageCircleIcon,
  SendIcon,
  StarIcon,
  XIcon,
} from "lucide-react"

import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription as ModalDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { places, type FeedPost, type PlaceItem } from "@/data"
import { useLanguage } from "@/i18n"
import { cn } from "cn"

import type { FeedComment } from "./comments"

function formatCount(count: number): string {
  if (count >= 1000) {
    const k = count / 1000
    return `${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}k`
  }
  return String(count)
}

function getPlace(post: FeedPost): PlaceItem | undefined {
  return post.placeId ? places.find((place) => place.id === post.placeId) : undefined
}

function displayPlaceName(place: PlaceItem | undefined, language: string, fallback: string) {
  if (!place) return fallback
  if (language === "km" && place.nameKm) return `${place.nameKm} • ${place.name}`
  return place.name
}

function AuthorLine({
  post,
  place,
  onOpenAuthor,
}: {
  post: FeedPost
  place?: PlaceItem
  onOpenAuthor?: (handle: string) => void
}) {
  const { t } = useLanguage()
  const identity = (
    <>
      <Avatar size="lg" className="size-10">
        <AvatarImage src={post.author.avatar} alt={post.author.name} />
        <AvatarFallback>{post.author.name.slice(0, 1)}</AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-col gap-0.5 text-left">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-base font-semibold text-foreground">
            {post.author.name}
          </span>
          {post.author.verified ? (
            <BadgeCheckIcon
              aria-label={t("card.verified")}
              className="size-4 shrink-0 text-primary"
            />
          ) : null}
        </span>
        <span className="flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
          <span>{place?.province ?? post.location}</span>
          {post.timestamp ? <span aria-hidden="true">·</span> : null}
          {post.timestamp ? <time className="text-xs">{post.timestamp}</time> : null}
        </span>
      </span>
    </>
  )

  return post.author.handle && onOpenAuthor ? (
    <button
      type="button"
      onClick={() => onOpenAuthor(post.author.handle!.replace(/^@/, ""))}
      className="flex min-w-0 items-center gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-ring"
    >
      {identity}
    </button>
  ) : (
    <div className="flex min-w-0 items-center gap-3">{identity}</div>
  )
}

export function FeedPostCard({
  post,
  commentCount,
  onOpenComments,
  onOpenAuthor,
}: {
  post: FeedPost
  commentCount: number
  onOpenComments: (post: FeedPost) => void
  onOpenAuthor?: (handle: string) => void
}) {
  const { language, t } = useLanguage()
  const [liked, setLiked] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)
  const place = getPlace(post)
  const has24Hours = place?.is24Hours === true || place?.hours?.toLowerCase() === "24 hours"
  const categoryKey = place?.categoryId ? `category.${place.categoryId}` as const : null

  return (
    <Card className="gap-0 overflow-hidden border-border p-0 shadow-sm transition-shadow duration-200 hover:shadow-md dark:shadow-none dark:hover:shadow-none">
      <CardHeader className="gap-3 px-4 pt-4 pb-0 sm:px-5 sm:pt-5">
        <div className="flex min-w-0 items-center justify-between gap-3">
          <AuthorLine post={post} place={place} onOpenAuthor={onOpenAuthor} />
          {has24Hours ? (
            <Badge
              variant="outline"
              className={cn(
                "border-success/30 bg-success/15 text-success",
                language === "km" && "h-auto text-sm"
              )}
            >
              {t("card.open24Hours")}
            </Badge>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => onOpenComments(post)}
          className="w-full text-left text-base leading-relaxed text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
          aria-label={`${t("feed.postDetails")}: ${post.title}`}
        >
          {post.description}
        </button>
      </CardHeader>

      <CardContent className="px-0 pt-4">
        <button
          type="button"
          onClick={() => onOpenComments(post)}
          aria-label={`${t("feed.postDetails")}: ${post.title}`}
          className="group/media relative block w-full overflow-hidden bg-muted text-left focus-visible:outline-2 focus-visible:outline-ring"
        >
          {imageLoading ? <Skeleton className="absolute inset-0 z-10 rounded-none" /> : null}
          <AspectRatio ratio={4 / 3}>
            <img
              src={post.image}
              alt={`${post.title}${post.location ? ` — ${post.location}` : ""}`}
              loading="lazy"
              onLoad={() => setImageLoading(false)}
              onError={() => setImageLoading(false)}
              className={cn(
                "size-full object-cover transition-transform duration-300 group-hover/media:scale-[1.02]",
                imageLoading && "opacity-0"
              )}
            />
          </AspectRatio>
        </button>
      </CardContent>

      <CardContent className="flex flex-col gap-2 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          {categoryKey ? (
            <Badge variant="secondary" className={language === "km" ? "h-auto text-sm" : ""}>
              {t(categoryKey)}
            </Badge>
          ) : null}
          {place?.rating != null ? (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-foreground">
              <StarIcon aria-hidden="true" className="size-4 fill-rating text-rating" />
              {place.rating.toFixed(1)}
            </span>
          ) : null}
        </div>
        <CardTitle className="text-xl font-semibold leading-[1.5]">
          {displayPlaceName(place, language, post.title)}
        </CardTitle>
        {(place?.address || post.location) ? (
          <p className="inline-flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
            <MapPinIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {place?.address ?? post.location}
          </p>
        ) : null}
      </CardContent>

      <CardFooter className="grid grid-cols-3 gap-1 border-t border-border bg-transparent p-2">
        <Button
          type="button"
          variant="ghost"
          size="lg"
          aria-pressed={liked}
          aria-label={t(liked ? "feed.liked" : "feed.like")}
          onClick={() => setLiked((value) => !value)}
          className={cn(
            "min-h-10 gap-2 text-sm text-muted-foreground",
            liked && "font-semibold text-secondary-foreground"
          )}
        >
          <HeartIcon aria-hidden="true" className={cn(liked && "fill-current")} />
          {formatCount(post.stats.likes + Number(liked))}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          aria-label={`${t("feed.comments")} ${commentCount}`}
          onClick={() => onOpenComments(post)}
          className="min-h-10 gap-2 text-sm text-muted-foreground"
        >
          <MessageCircleIcon aria-hidden="true" />
          {formatCount(commentCount)}
        </Button>
        <div className="flex min-h-10 items-center justify-center gap-2 text-sm text-muted-foreground">
          <EyeIcon aria-hidden="true" className="size-4" />
          {formatCount(post.stats.views)}
        </div>
      </CardFooter>
    </Card>
  )
}

function CommentRow({
  comment,
  onReply,
}: {
  comment: FeedComment
  onReply: (author: string) => void
}) {
  const { language, t } = useLanguage()
  const [liked, setLiked] = useState(false)

  return (
    <article className="flex items-start gap-3">
      <Avatar size="default" className="size-9">
        <AvatarImage src={comment.avatar} alt={comment.author} />
        <AvatarFallback>{comment.author.slice(0, 1)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="rounded-xl bg-background px-3 py-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="text-sm font-semibold text-foreground">{comment.author}</span>
            <time className="text-xs text-muted-foreground">{comment.timestamp}</time>
          </div>
          <p className="pt-1 text-sm leading-relaxed text-foreground">
            {language === "km" && comment.textKm ? comment.textKm : comment.text}
          </p>
        </div>
        <div className="flex items-center gap-4 px-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            aria-pressed={liked}
            onClick={() => setLiked((value) => !value)}
            className={cn("min-h-10 px-1 text-sm text-muted-foreground", liked && "text-secondary-foreground")}
          >
            {liked ? t("feed.liked") : t("feed.like")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onReply(comment.author)}
            className="min-h-10 px-1 text-sm text-muted-foreground"
          >
            {t("feed.reply")}
          </Button>
        </div>
      </div>
    </article>
  )
}

export function PostCommentsDialog({
  post,
  comments,
  commentCount,
  open,
  onOpenChange,
  onSubmitComment,
}: {
  post: FeedPost | null
  comments: FeedComment[]
  commentCount: number
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmitComment: (post: FeedPost, text: string) => void
}) {
  const { language, t } = useLanguage()
  const [commentText, setCommentText] = useState("")
  const commentsEndRef = useRef<HTMLDivElement>(null)
  const commentInputRef = useRef<HTMLInputElement>(null)
  const place = post ? getPlace(post) : undefined

  useEffect(() => {
    if (open) commentsEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [comments.length, open])

  if (!post) return null

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = commentText.trim()
    if (!text) return
    onSubmitComment(post, text)
    setCommentText("")
  }

  const replyTo = (author: string) => {
    setCommentText((current) => `${current ? `${current} ` : ""}@${author} `)
    commentInputRef.current?.focus()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-foreground/55 dark:bg-background/75"
        className="h-[85vh] max-h-[85vh] w-[95vw] max-w-[680px] gap-0 overflow-hidden bg-popover p-0 text-popover-foreground shadow-lg dark:shadow-none"
      >
        <DialogHeader className="sticky top-0 z-10 shrink-0 border-b border-border bg-popover px-4 py-3 pr-14 text-left sm:px-6">
          <DialogTitle className="text-base leading-relaxed sm:text-lg">
            {t("feed.postDetails")}
          </DialogTitle>
          <ModalDescription className="text-sm">
            {post.author.name}
            {post.timestamp ? ` · ${post.timestamp}` : ""}
          </ModalDescription>
          <DialogClose
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label={t("feed.closeModal")}
                className="absolute top-2 right-3 size-10"
              />
            }
          >
            <XIcon />
          </DialogClose>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex flex-col gap-4 px-4 py-4 sm:gap-5 sm:px-6 sm:py-5">
            <div className="flex items-center gap-3">
              <Avatar size="lg" className="size-10">
                <AvatarImage src={post.author.avatar} alt={post.author.name} />
                <AvatarFallback>{post.author.name.slice(0, 1)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-foreground">
                  {post.author.name}
                  {post.author.verified ? (
                    <BadgeCheckIcon aria-label={t("card.verified")} className="size-4 text-primary" />
                  ) : null}
                </p>
                <p className="text-sm text-muted-foreground">
                  {place?.province ?? post.location}
                  {post.timestamp ? ` · ${post.timestamp}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold leading-[1.5] text-foreground sm:text-xl">
                {post.title}
              </h2>
              <p className="text-base leading-relaxed text-foreground">{post.description}</p>
            </div>

            <div className="overflow-hidden rounded-xl border border-border bg-muted">
              <AspectRatio ratio={4 / 3}>
                <img src={post.image} alt={post.title} className="size-full object-cover" />
              </AspectRatio>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {place?.categoryId ? (
                  <Badge variant="secondary" className={language === "km" ? "h-auto text-sm" : ""}>
                    {t(`category.${place.categoryId}`)}
                  </Badge>
                ) : null}
                {place?.rating != null ? (
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-foreground">
                    <StarIcon aria-hidden="true" className="size-4 fill-rating text-rating" />
                    {place.rating.toFixed(1)}
                  </span>
                ) : null}
                {place?.is24Hours || place?.hours?.toLowerCase() === "24 hours" ? (
                  <Badge
                    variant="outline"
                    className={cn(
                      "border-success/30 bg-success/15 text-success",
                      language === "km" && "h-auto text-sm"
                    )}
                  >
                    {t("card.open24Hours")}
                  </Badge>
                ) : null}
              </div>
              <h3 className="text-xl font-semibold leading-[1.5] text-foreground">
                {displayPlaceName(place, language, post.title)}
              </h3>
              {(place?.address || post.location) ? (
                <p className="inline-flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
                  <MapPinIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  {place?.address ?? post.location}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border py-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <HeartIcon aria-hidden="true" className="size-4 text-primary" />
                {formatCount(post.stats.likes)} {t("card.likes")}
              </span>
              <span>{formatCount(commentCount)} {t("feed.comments")}</span>
              <span>{formatCount(post.stats.views)} {t("card.views")}</span>
            </div>

            <section className="flex flex-col gap-4" aria-label={t("feed.comments")}>
              <h3 className="text-base font-semibold text-foreground">
                {t("feed.comments")} ({formatCount(commentCount)})
              </h3>
              {comments.length ? (
                <div className="flex flex-col gap-4">
                  {comments.map((comment) => (
                    <CommentRow key={comment.id} comment={comment} onReply={replyTo} />
                  ))}
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t("feed.noComments")}
                </p>
              )}
              <div ref={commentsEndRef} />
            </section>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="sticky bottom-0 z-10 shrink-0 border-t border-border bg-popover px-3 py-3 sm:px-5"
        >
          <Field orientation="horizontal" className="items-center gap-2">
            <FieldLabel htmlFor="feed-comment-input" className="sr-only">
              {t("feed.commentPlaceholder")}
            </FieldLabel>
            <Input
              ref={commentInputRef}
              id="feed-comment-input"
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder={t("feed.commentPlaceholder")}
              className="h-11 min-w-0 bg-background text-base"
              autoComplete="off"
            />
            <Button type="submit" disabled={!commentText.trim()} className="min-h-11">
              <SendIcon data-icon="inline-start" />
              <span className="hidden sm:inline">{t("feed.submitComment")}</span>
            </Button>
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  )
}

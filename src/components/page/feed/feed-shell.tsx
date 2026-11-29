import { useEffect, useRef, useState } from "react"

import { feedPosts } from "@/data"
import { toast } from "@/components/ui/toast"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { useLanguage } from "@/i18n"
import { cn } from "cn"

import { sampleCommentsByPost, type FeedComment } from "./comments"
import {
  FeedPostCard,
  PostCommentsDialog,
} from "./posts"
import {
  AccountNotifications,
  LatestNews,
  SideActivity,
} from "./side-activity"

export type FeedShellProps = {
  onOpenAuthor?: (handle: string) => void
}

const tabTriggerClass =
  "h-auto flex-none rounded-none border-0 pr-5 pl-0 pb-3 text-sm font-medium text-muted-foreground after:bottom-0 after:h-0.5 after:bg-primary after:opacity-0 hover:text-foreground data-active:border-0 data-active:bg-transparent data-active:text-foreground data-active:after:opacity-100"

export function FeedShell({ onOpenAuthor }: FeedShellProps) {
  const { t } = useLanguage()
  const [activePostId, setActivePostId] = useState<string | null>(null)
  const [hidden, setHidden] = useState(false)
  const lastScrollY = useRef(0)
  const [commentsByPost, setCommentsByPost] = useState<Record<string, FeedComment[]>>(
    () =>
      Object.fromEntries(
        Object.entries(sampleCommentsByPost).map(([postId, comments]) => [
          postId,
          [...comments],
        ])
      )
  )
  const [newCommentCounts, setNewCommentCounts] = useState<Record<string, number>>({})

  const activePost = feedPosts.find((post) => post.id === activePostId) ?? null

  useEffect(() => {
    let ticking = false

    const onScroll = () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(() => {
        const y = window.scrollY
        const direction = y - lastScrollY.current
        if (Math.abs(direction) > 4) {
          setHidden(direction > 0)
        }
        lastScrollY.current = y
        ticking = false
      })
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const addComment = (postId: string, text: string) => {
    const comment: FeedComment = {
      id: `comment-${Date.now()}`,
      author: "Dara",
      avatar: "/assets/dara.webp",
      timestamp: "now",
      text,
      textKm: text,
    }

    setCommentsByPost((current) => ({
      ...current,
      [postId]: [...(current[postId] ?? []), comment],
    }))
    setNewCommentCounts((current) => ({
      ...current,
      [postId]: (current[postId] ?? 0) + 1,
    }))
    toast.add({ type: "success", title: t("feed.commentPosted") })
  }

  const feedList = (
    <section aria-label={t("nav.feed")} className="flex min-w-0 flex-col gap-4">
      {feedPosts.map((post) => (
        <FeedPostCard
          key={post.id}
          post={post}
          commentCount={post.stats.comments + (newCommentCounts[post.id] ?? 0)}
          onOpenComments={() => setActivePostId(post.id)}
          onOpenAuthor={onOpenAuthor}
        />
      ))}
    </section>
  )

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <Tabs defaultValue="feed" className="gap-0 lg:hidden">
        <div
          className={cn(
            "sticky top-[var(--header-h,4rem)] z-30 -mx-4 border-b border-border bg-background/95 px-4 backdrop-blur transition-transform duration-300 sm:-mx-6 sm:px-6",
            hidden && "-translate-y-full"
          )}
        >
          <TabsList variant="line" className="h-auto w-full justify-start rounded-none">
            <TabsTrigger value="feed" className={tabTriggerClass}>
              {t("nav.feed")}
            </TabsTrigger>
            <TabsTrigger value="notifications" className={tabTriggerClass}>
              {t("feed.notificationsTitle")}
            </TabsTrigger>
            <TabsTrigger value="news" className={tabTriggerClass}>
              {t("feed.latestNews")}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="feed" className="flex flex-col gap-4 pt-4">
          {feedList}
        </TabsContent>
        <TabsContent value="notifications" className="pt-4">
          <AccountNotifications
            onOpenPost={(postId) => setActivePostId(postId)}
            onOpenAuthor={onOpenAuthor}
          />
        </TabsContent>
        <TabsContent value="news" className="pt-4">
          <LatestNews onOpenPost={(postId) => setActivePostId(postId)} />
        </TabsContent>
      </Tabs>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)_240px] xl:gap-6">
        <SideActivity
          onOpenPost={(postId) => setActivePostId(postId)}
          onOpenAuthor={onOpenAuthor}
        />

        <div className="hidden lg:block">{feedList}</div>

        <aside
          aria-hidden="true"
          className="hidden xl:sticky xl:top-[calc(var(--header-h,4rem)+1rem)] xl:block xl:min-h-40"
        />
      </div>

      <PostCommentsDialog
        post={activePost}
        comments={activePost ? commentsByPost[activePost.id] ?? [] : []}
        commentCount={activePost ? activePost.stats.comments + (newCommentCounts[activePost.id] ?? 0) : 0}
        open={activePost !== null}
        onOpenChange={(open) => !open && setActivePostId(null)}
        onSubmitComment={(post, text) => addComment(post.id, text)}
      />
    </div>
  )
}

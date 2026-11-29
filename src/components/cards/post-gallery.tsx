import { useRef, useState } from "react"

import { cn } from "cn"

export type PostGalleryProps = {
  images: string[]
  /** Used as the alt text; the post title describes the photo story. */
  title: string
  /** `compact` shows only the first photo plus a count badge (grid cards). */
  variant?: "compact" | "full"
  className?: string
}

/**
 * Swipeable photo strip. No arrows and no dots — the `n/total` pill is the only
 * affordance, which is what a phone feed needs and what a 2-up grid cannot fit.
 */
export function PostGallery({
  images,
  title,
  variant = "full",
  className,
}: PostGalleryProps) {
  const [index, setIndex] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)

  const extra = images.length - 1

  const handleScroll = () => {
    const track = trackRef.current
    if (!track) return
    // Slides are exactly one track wide, so the scroll offset is the index.
    const next = Math.round(track.scrollLeft / track.clientWidth)
    if (next !== index) setIndex(next)
  }

  return (
    <div className={cn("relative min-w-0 overflow-hidden", className)}>
      <div
        ref={trackRef}
        onScroll={handleScroll}
        tabIndex={variant === "full" ? 0 : -1}
        aria-label={title}
        className={cn(
          "flex snap-x snap-mandatory",
          variant === "full"
            ? "no-scrollbar overflow-x-auto focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            : "overflow-hidden"
        )}
      >
        {(variant === "full" ? images : images.slice(0, 1)).map((src, i) => (
          <div
            key={`${src}-${i}`}
            className="aspect-[4/3] w-full shrink-0 snap-center bg-muted"
          >
            <img
              src={src}
              alt={i === 0 ? title : ""}
              loading="lazy"
              className="size-full object-cover"
            />
          </div>
        ))}
      </div>

      {extra > 0 ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-full bg-foreground/60 px-2 py-0.5 text-xs font-medium text-background backdrop-blur-xs"
        >
          {variant === "full" ? `${index + 1}/${images.length}` : `+${extra}`}
        </span>
      ) : null}
    </div>
  )
}

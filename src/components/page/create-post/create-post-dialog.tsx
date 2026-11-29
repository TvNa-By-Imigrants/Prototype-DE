import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react"
import {
  ImagePlusIcon,
  LoaderCircleIcon,
  MapPinIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  dialogSheetClass,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { places, type Profile } from "@/data"
import { useLanguage } from "@/i18n"
import { ACCEPTED, addPhotos, MAX_PHOTOS } from "./photos"
import type { Photo } from "./types"
import { cn } from "cn"

export type CreatePostDialogProps = {
  open: boolean
  author: Pick<Profile, "name" | "avatar">
  onOpenChange: (open: boolean) => void
}

const BODY_LIMIT = 500
/** Prototype only: no upload endpoint, so a file "finishes" after this delay. */
const UPLOAD_MS = 900

/** Design review only: seeds each documented state without typing or picking files. */
const previewStates = [
  { id: "default", key: "createPost.previewDefault" },
  { id: "text", key: "createPost.previewText" },
  { id: "photos", key: "createPost.previewPhotos" },
  { id: "uploading", key: "createPost.previewUploading" },
  { id: "fileError", key: "createPost.previewFileError" },
  { id: "location", key: "createPost.previewLocation" },
] as const

type PreviewState = (typeof previewStates)[number]["id"]

const seedPhotos: Photo[] = [
  { id: "seed-1", src: "/assets/tsutayabookstore.webp", uploading: false },
  { id: "seed-2", src: "/assets/klengofvintage.webp", uploading: false },
]

const seedBody = "Quiet corners in BKK1: coffee, old books and a courtyard that stays cool till noon."

/** Past the 350 threshold, so the "Text + count" state actually shows the counter. */
const seedLongBody =
  "Spent the morning walking BKK1 with no plan and found the best coffee I have had in Phnom Penh. " +
  "The courtyard stays cool until noon, the staff let you sit with a book for hours, and nobody rushes you out. " +
  "Two floors of second-hand books upstairs, most of them a dollar or two, and a record shelf in the back. " +
  "Go before 10am if you want the corner seat by the window, and take the stairs — the lift has been broken for months."

function PhotoTile({
  photo,
  onRemove,
  single,
}: {
  photo: Photo
  onRemove: (id: string) => void
  single: boolean
}) {
  const { t } = useLanguage()

  return (
    <li
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-muted",
        single && "col-span-2"
      )}
    >
      <img
        src={photo.src}
        alt=""
        className={cn("w-full object-cover", single ? "max-h-72" : "aspect-square")}
      />
      {photo.uploading ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-foreground/45 text-background">
          <LoaderCircleIcon className="size-5 animate-spin" />
          <span className="text-sm font-medium">{t("createPost.uploading")}</span>
        </div>
      ) : null}
      <Button
        type="button"
        variant="secondary"
        size="icon-xs"
        disabled={photo.uploading}
        aria-label={t("createPost.removePhoto")}
        onClick={() => onRemove(photo.id)}
        className="absolute top-1.5 right-1.5 rounded-full shadow-xs"
      >
        <XIcon />
      </Button>
    </li>
  )
}

export function CreatePostDialog({ open, author, onOpenChange }: CreatePostDialogProps) {
  const { t } = useLanguage()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const timers = useRef<number[]>([])

  const [preview, setPreview] = useState<PreviewState>("default")
  const [body, setBody] = useState("")
  const [photos, setPhotos] = useState<Photo[]>([])
  const [photoOpen, setPhotoOpen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [fileError, setFileError] = useState<string>()
  const [bodyInvalid, setBodyInvalid] = useState(false)
  const [location, setLocation] = useState<string>()
  const [locationOpen, setLocationOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [submitting, setSubmitting] = useState(false)

  // Object URLs belong to this dialog instance only — revoke before they leak.
  const blobUrls = useRef<string[]>([])
  useEffect(() => {
    const pending = timers.current
    const urls = blobUrls
    return () => {
      pending.forEach(clearTimeout)
      urls.current.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  const revoke = (src: string) => {
    if (!src.startsWith("blob:")) return
    blobUrls.current = blobUrls.current.filter((url) => url !== src)
    URL.revokeObjectURL(src)
  }

  const addFiles = (files: FileList | File[]) => {
    const picked = Array.from(files)
    const sources = picked.map((file) => ({ type: file.type, src: URL.createObjectURL(file) }))
    const { added, error } = addPhotos(photos, sources, {
      type: t("createPost.errFileType"),
      tooMany: t("createPost.errTooMany"),
    })

    // Rejected files never reach a tile, so their URLs are freed straight away.
    sources.forEach((file) => {
      if (added.some((photo) => photo.src === file.src)) blobUrls.current.push(file.src)
      else URL.revokeObjectURL(file.src)
    })

    if (error) {
      setFileError(error)
      return
    }

    setFileError(undefined)
    setBodyInvalid(false)
    // Clamp as well: the rule reads the list from this render, so never trust it alone.
    setPhotos((current) => [...current, ...added].slice(0, MAX_PHOTOS))

    // Prototype only: stand-in for the upload response.
    const ids = new Set(added.map((photo) => photo.id))
    timers.current.push(
      window.setTimeout(() => {
        setPhotos((current) =>
          current.map((photo) => (ids.has(photo.id) ? { ...photo, uploading: false } : photo))
        )
      }, UPLOAD_MS)
    )
  }

  const removePhoto = (id: string) => {
    setPhotos((current) =>
      current.filter((photo) => {
        if (photo.id !== id) return true
        revoke(photo.src)
        return false
      })
    )
    setFileError(undefined)
  }

  const reset = () => {
    setPreview("default")
    setBody("")
    blobUrls.current.forEach((url) => URL.revokeObjectURL(url))
    blobUrls.current = []
    setPhotos([])
    setPhotoOpen(false)
    setDragging(false)
    setFileError(undefined)
    setBodyInvalid(false)
    setLocation(undefined)
    setLocationOpen(false)
    setQuery("")
  }

  const applyPreview = (next: PreviewState) => {
    reset()
    setPreview(next)

    if (next === "text") setBody(seedLongBody)
    if (next === "photos") {
      setBody(seedBody)
      setPhotoOpen(true)
      setPhotos(seedPhotos)
    }
    if (next === "uploading") {
      setPhotoOpen(true)
      setPhotos(seedPhotos.map((photo) => ({ ...photo, uploading: true })))
    }
    if (next === "fileError") {
      setPhotoOpen(true)
      setFileError(t("createPost.errFileType"))
    }
    if (next === "location") {
      setBody(seedBody)
      // `places` is a non-empty constant, so no fallback is needed.
      setLocation(places[0].name)
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    // The zone may be closed: open it so the photos — or the error — have
    // somewhere to appear.
    setPhotoOpen(true)
    addFiles(event.dataTransfer.files)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const empty = !body.trim() && photos.length === 0
    const tooLong = body.length > BODY_LIMIT
    if (empty || tooLong) {
      setBodyInvalid(true)
      toast.add({
        type: "error",
        title: t(tooLong ? "createPost.errLongTitle" : "createPost.errEmptyTitle"),
        description: t(tooLong ? "createPost.errLongBody" : "createPost.errEmptyBody"),
        priority: "high",
        timeout: 6000,
      })
      return
    }

    setSubmitting(true)
    // Prototype only: no backend — the post is not persisted anywhere yet.
    window.setTimeout(() => {
      setSubmitting(false)
      toast.add({ type: "success", title: t("createPost.postedTitle"), description: t("createPost.postedBody") })
      reset()
      onOpenChange(false)
    }, 600)
  }

  const uploadingCount = photos.filter((photo) => photo.uploading).length
  const matchQuery = query.trim().toLowerCase()
  const locationMatches = matchQuery
    ? places
        .filter(
          (place) =>
            place.name.toLowerCase().includes(matchQuery) ||
            (place.nameKm ?? "").includes(matchQuery) ||
            place.area.toLowerCase().includes(matchQuery)
        )
        .slice(0, 6)
    : places.slice(0, 6)

  const canAddPhotos = photos.length < MAX_PHOTOS

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset()
        onOpenChange(next)
      }}
    >
      <DialogContent
        className={cn(
          "gap-0 overflow-hidden p-0",
          dialogSheetClass,
          "sm:w-[calc(100vw-2rem)] sm:max-w-[560px]"
        )}
      >
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          {/* Drop is handled here, not on the photo zone: the zone is
              collapsed by default, so without a listener on this wrapper a
              dropped file would navigate away and destroy the draft. */}
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null))
                setDragging(false)
            }}
            onDrop={handleDrop}
            className={cn(
              "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 transition-colors sm:p-6",
              dragging && "bg-primary/5"
            )}
          >
            <DialogHeader className="flex-row items-center gap-3 text-left">
              <Avatar className="size-10 shrink-0">
                {author.avatar ? <AvatarImage src={author.avatar} alt="" /> : null}
                <AvatarFallback className="bg-secondary text-sm font-semibold text-secondary-foreground">
                  {author.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col gap-1">
                <DialogTitle>{t("createPost.title")}</DialogTitle>
                <span className="w-fit rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                  {t("createPost.audience")}
                </span>
              </div>
            </DialogHeader>

            <FieldGroup className="gap-4">
              <Field data-invalid={bodyInvalid}>
                <Textarea
                  autoFocus
                  className="min-h-28 resize-none border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0 dark:bg-transparent"
                  placeholder={t("createPost.bodyPlaceholder")}
                  // No visible label, so name the field explicitly instead of
                  // relying on the placeholder, which vanishes once typed.
                  aria-label={t("createPost.bodyPlaceholder")}
                  value={body}
                  aria-invalid={bodyInvalid}
                  onChange={(event) => {
                    setBody(event.target.value)
                    setBodyInvalid(false)
                  }}
                />
                <FieldError>
                  {bodyInvalid
                    ? t(body.length > BODY_LIMIT ? "createPost.errLongBody" : "createPost.errEmptyBody")
                    : undefined}
                </FieldError>
              </Field>

              {/* Absolutely positioned, so it is not a flex item and adds no gap. */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                aria-label={t("createPost.addPhotos")}
                accept={ACCEPTED.join(",")}
                tabIndex={-1}
                className="sr-only"
                onChange={(event) => {
                  if (event.target.files) addFiles(event.target.files)
                  event.target.value = ""
                }}
              />

              {/* Not rendered at rest: an empty Field would still cost a
                  FieldGroup gap, which is the chrome this restyle removed. */}
              {photoOpen ? (
                <Field data-invalid={!!fileError}>
                  <div
                    className={cn(
                      "flex flex-col gap-2 rounded-xl border border-transparent",
                      photos.length === 0 && "border-dashed border-input"
                    )}
                  >
                    {photos.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex w-full flex-col items-center gap-1.5 px-4 py-6 text-center"
                      >
                        <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                          <ImagePlusIcon className="size-5" />
                        </span>
                        <span className="text-sm font-medium text-foreground">
                          {t("createPost.uploadTitle")}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {t("createPost.uploadHint")}
                        </span>
                      </button>
                    ) : (
                      <ul className="grid grid-cols-2 gap-2">
                        {photos.map((photo) => (
                          <PhotoTile
                            key={photo.id}
                            photo={photo}
                            onRemove={removePhoto}
                            single={photos.length === 1}
                          />
                        ))}
                      </ul>
                    )}

                    {photos.length > 0 && canAddPhotos ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="self-start"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <ImagePlusIcon data-icon="inline-start" />
                        <span>{t("createPost.addPhotos")}</span>
                      </Button>
                    ) : null}
                  </div>

                  <FieldError>{fileError}</FieldError>
                </Field>
              ) : null}

              {location ? (
                <div className="flex items-center gap-2">
                  <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm text-secondary-foreground">
                    <MapPinIcon className="size-3.5 shrink-0" />
                    <span className="truncate">{location}</span>
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={t("createPost.removeLocation")}
                    onClick={() => setLocation(undefined)}
                  >
                    <XIcon />
                  </Button>
                </div>
              ) : null}

              {locationOpen ? (
                <div className="flex flex-col gap-2">
                  <Input
                    autoFocus
                    className="h-11 rounded-lg px-3 text-base md:text-sm"
                    placeholder={t("createPost.locationPlaceholder")}
                    aria-label={t("createPost.locationSearchAria")}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => {
                      // The search box lives inside the post form: Enter must
                      // take the first match, never publish the post.
                      if (event.key !== "Enter") return
                      event.preventDefault()
                      const match = locationMatches[0]
                      if (!match) return
                      setLocation(match.name)
                      setLocationOpen(false)
                      setQuery("")
                    }}
                  />
                  <ul className="max-h-40 overflow-y-auto rounded-lg border border-border">
                    {locationMatches.length === 0 ? (
                      <li className="px-3 py-2 text-sm text-muted-foreground">
                        {t("createPost.noLocationResults")}
                      </li>
                    ) : (
                      locationMatches.map((place) => (
                        <li key={place.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setLocation(place.name)
                              setLocationOpen(false)
                              setQuery("")
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left hover:bg-muted"
                          >
                            <SearchIcon className="size-3.5 shrink-0 text-muted-foreground" />
                            <span className="truncate text-sm text-foreground">{place.name}</span>
                            <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                              {place.area}
                            </span>
                          </button>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              ) : null}
            </FieldGroup>
          </div>

          {/* Not `DialogFooter`: its `flex-col-reverse`/`sm:flex-row` base would fight
              a same-specificity `flex-row`. This row is one line at every width. */}
          <div className="flex items-center gap-1 border-t border-border p-3 sm:px-4">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("createPost.addPhotos")}
              aria-expanded={photoOpen}
              // One tap to the picker, as every platform does; the zone is
              // already open behind it if they cancel.
              onClick={() => {
                setPhotoOpen(true)
                fileInputRef.current?.click()
              }}
            >
              <ImagePlusIcon />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("createPost.addLocation")}
              onClick={() => setLocationOpen(true)}
            >
              <MapPinIcon />
            </Button>

            <span className="flex-1" />

            {/* Noise at rest: the count only appears near the limit, and it sits
                beside the submit the way X and Facebook place theirs. */}
            {body.length > 350 ? (
              <span
                className={cn(
                  "mr-1 text-xs tabular-nums text-muted-foreground",
                  body.length > BODY_LIMIT && "text-destructive"
                )}
              >
                {t("createPost.bodyCount").replace("{count}", String(body.length))}
              </span>
            ) : null}
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              {t("createPost.cancel")}
            </Button>
            <Button type="submit" disabled={submitting || uploadingCount > 0} className="font-semibold">
              {t(submitting ? "createPost.submitting" : "createPost.submit")}
            </Button>
          </div>

          {/* Design review only: delete this strip with `previewStates`/`applyPreview`. */}
          <div className="hidden grid-cols-6 gap-1 border-t border-border bg-muted/30 p-2 sm:grid">
            {previewStates.map((state) => (
              <Button
                key={state.id}
                type="button"
                size="xs"
                variant={preview === state.id ? "secondary" : "ghost"}
                onClick={() => applyPreview(state.id)}
                className="h-7 min-w-0 px-1 text-[11px] text-muted-foreground"
              >
                <span className="truncate">{t(state.key)}</span>
              </Button>
            ))}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

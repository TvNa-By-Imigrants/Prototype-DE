import type { Photo } from "./types"

/** Accepted image types, shared by the picker's `accept` and the rule below. */
export const ACCEPTED = ["image/png", "image/jpeg", "image/webp"]
export const MAX_PHOTOS = 4

export type PhotoInput = { type: string; src: string }

/** Monotonic, so removing a photo and adding again cannot reuse a key. */
let nextId = 0

/**
 * The photo rules, pure so they can be checked without a DOM: allowlist first,
 * then the cap counted against the current list. Returns the photos to append,
 * or the error to show — the caller owns state and object URLs.
 *
 * shortcut: no automated test (the repo has no test runner); checked by hand in
 * `photos.check.ts`. Add a runner when the real uploader lands.
 */
export function addPhotos(
  current: Photo[],
  files: PhotoInput[],
  errorFor: { type: string; tooMany: string }
): { added: Photo[]; error?: string } {
  if (files.length === 0) return { added: [] }
  if (files.some((file) => !ACCEPTED.includes(file.type))) return { added: [], error: errorFor.type }

  const room = MAX_PHOTOS - current.length
  if (room <= 0) return { added: [], error: errorFor.tooMany }

  return {
    added: files.slice(0, room).map((file) => ({
      id: `photo-${++nextId}`,
      src: file.src,
      uploading: true,
    })),
  }
}

/**
 * Self-check for `photos.ts`. No test runner in this repo and Node 20 cannot run
 * TypeScript, so compile it once and run the output:
 *   ./node_modules/.bin/tsc --ignoreConfig --outDir /tmp/pc --module commonjs \
 *     --target es2022 --strict src/components/page/create-post/photos.check.ts
 *   node /tmp/pc/photos.check.js
 * Every assertion throws loudly, so a broken rule fails the command.
 */
import { addPhotos, MAX_PHOTOS } from "./photos"

function assertEqual(actual: unknown, expected: unknown, what: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
  }
}

const errors = { type: "bad type", tooMany: "too many" }
const png = (src: string) => ({ type: "image/png", src })
const ready = (id: string) => ({ id, src: id, uploading: false })

// An empty pick is a no-op, not an error.
assertEqual(addPhotos([], [], errors), { added: [] }, "empty pick")

// A foreign type is rejected before any cap maths.
assertEqual(addPhotos([], [{ type: "text/plain", src: "a" }], errors).error, "bad type", "bad type")

// The cap counts the current list, so a second fast drop cannot pass it twice.
const two = [ready("a"), ready("b")]
assertEqual(addPhotos(two, [png("c"), png("d"), png("e")], errors).added.length, 2, "fills the room")
assertEqual(addPhotos(two, [png("c"), png("d"), png("e")], errors).added[0].src, "c", "keeps order")

// A full list is an error, and adds nothing.
const full = Array.from({ length: MAX_PHOTOS }, (_, index) => ready(String(index)))
assertEqual(addPhotos(full, [png("z")], errors), { added: [], error: "too many" }, "full")

// Everything accepted starts in the uploading state.
assertEqual(addPhotos([], [png("a")], errors).added[0].uploading, true, "starts uploading")

// Ids are unique even after a removal frees a slot, so React keys never collide.
const first = addPhotos([], [png("a")], errors).added[0]
const freed = addPhotos([{ ...first, uploading: false }], [png("b")], errors).added[0]
assertEqual(first.id === freed.id, false, "unique ids")

console.log("photos.check: all assertions passed")

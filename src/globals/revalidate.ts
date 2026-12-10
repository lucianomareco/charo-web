import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'
import { revalidatePath } from 'next/cache'

// Every public page reads the Home and Site globals and the media they point to,
// so any edit refreshes the whole site. A route pattern like '/[locale]' does not
// match here because the pages live inside the (frontend) route group.
function refreshAll(req: { context?: Record<string, unknown> }) {
  if (req.context?.disableRevalidate) return
  try {
    revalidatePath('/', 'layout')
  } catch {
    // Outside a Next.js request (seed script): nothing to revalidate.
  }
}

export const revalidateSite: GlobalAfterChangeHook = ({ doc, req }) => {
  refreshAll(req)
  return doc
}

export const revalidateMedia: CollectionAfterChangeHook = ({ doc, req }) => {
  refreshAll(req)
  return doc
}

export const revalidateMediaDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  refreshAll(req)
  return doc
}

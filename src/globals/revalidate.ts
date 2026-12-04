import type { GlobalAfterChangeHook } from 'payload'
import { revalidatePath } from 'next/cache'

// Rebuild the public pages right after an edit is saved in the admin.
export const revalidateSite: GlobalAfterChangeHook = ({ doc, req }) => {
  if (req.context?.disableRevalidate) return doc
  try {
    revalidatePath('/[locale]', 'page')
  } catch {
    // Outside a Next.js request (seed script): nothing to revalidate.
  }
  return doc
}

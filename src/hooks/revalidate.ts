import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, GlobalAfterChangeHook } from 'payload'

// Content changes should show up without a redeploy. Outside a request
// (for example the seed script) revalidation is unavailable, so ignore that.
const refresh = () => {
  try {
    revalidatePath('/', 'layout')
  } catch {
    /* not in a Next.js request context */
  }
}

export const revalidateCollection: CollectionAfterChangeHook = ({ doc }) => {
  refresh()
  return doc
}
export const revalidateGlobal: GlobalAfterChangeHook = ({ doc }) => {
  refresh()
  return doc
}

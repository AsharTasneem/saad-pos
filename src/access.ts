import type { Access, FieldAccess } from 'payload'

export const isAdmin: Access = ({ req }) => req.user?.role === 'admin'
export const isAuthed: Access = ({ req }) => Boolean(req.user)
export const nobody: Access = () => false
export const adminField: FieldAccess = ({ req }) => req.user?.role === 'admin'

/** Public can read published docs; signed-in editors also see drafts. */
export const publishedOrAuthed: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

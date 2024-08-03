/**
 * NOTE: DO NOT USE PartialExceptFor or other type utils here, it will break the validation of the request
 * (TSOA route.js generation models.X.properties variable is not properly generated)
 */

import { TagInputRequest } from './TagInputRequest'

export interface UpdateStoryRequest {
  visibility?: string
  image?: {
    mimeType?: string
    size?: number
    base64?: string
  } | null
  title?: string
  body?: string
  tags?: TagInputRequest[]
  /** Only false is accepted: it finishes a draft. A finished story can never become a draft again. */
  isDraft?: false
}

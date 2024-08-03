import { PartialExceptFor, VisibilityEnum } from '@hatsuportal/common'
import { TagInputDTO } from './TagInputDTO'

export type UpdateStoryImageInputDTO = Partial<{
  mimeType?: string
  size: number
  base64: string
}>

export type UpdateStoryInputDTO = PartialExceptFor<
  {
    id: string
    visibility: VisibilityEnum
    image: UpdateStoryImageInputDTO | null
    title: string
    body: string
    tags: TagInputDTO[]
    /** Only `false` is accepted: it finishes a draft. A finished story can never become a draft again. */
    isDraft: false
  },
  'id'
>

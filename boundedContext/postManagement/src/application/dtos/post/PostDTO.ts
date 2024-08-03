import { EntityTypeEnum, VisibilityEnum } from '@hatsuportal/common'

export interface PostDTO {
  readonly id: string
  readonly visibility: VisibilityEnum
  readonly title: string
  readonly postType: EntityTypeEnum
  readonly createdById: string
  readonly createdAt: number
  readonly updatedAt: number
  /** A draft is still being composed by its creator and is hidden from every listing, search and count. */
  readonly isDraft: boolean
}

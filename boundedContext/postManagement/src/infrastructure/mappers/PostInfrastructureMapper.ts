import { EntityTypeEnum, PartialExceptFor, unixtimeNow, validateAndCastEnum, VisibilityEnum } from '@hatsuportal/common'
import { Post } from '../../domain'
import { PostDatabaseSchema } from '../schemas/PostDatabaseSchema'
import { PostDTO } from '../../application'

export interface IPostInfrastructureMapper {
  toDTO(post: PostDatabaseSchema): PostDTO
  toPostInsertRecord(post: Post, postType: EntityTypeEnum): PostDatabaseSchema
  toPostUpdateRecord(post: Post, postType: EntityTypeEnum): PartialExceptFor<PostDatabaseSchema, 'id'>
}

export class PostInfrastructureMapper implements IPostInfrastructureMapper {
  constructor() {}

  toDTO(post: PostDatabaseSchema): PostDTO {
    return {
      id: post.id,
      visibility: validateAndCastEnum(post.visibility, VisibilityEnum),
      title: post.title,
      postType: validateAndCastEnum(post.postType, EntityTypeEnum),
      createdById: post.createdById,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      isDraft: post.isDraft
    }
  }

  toPostInsertRecord(post: Post, postType: EntityTypeEnum): PostDatabaseSchema {
    const createdAt = unixtimeNow()
    return {
      id: post.id.value,
      title: post.title.value,
      visibility: post.visibility.value,
      postType: postType,
      createdById: post.createdById.value,
      createdAt: createdAt,
      updatedAt: createdAt,
      isDraft: post.isDraft
    }
  }

  toPostUpdateRecord(post: Post, postType: EntityTypeEnum): PartialExceptFor<PostDatabaseSchema, 'id'> {
    const updatedAt = unixtimeNow()
    return {
      id: post.id.value,
      title: post.title.value,
      visibility: post.visibility.value,
      postType: postType,
      updatedAt: updatedAt,
      isDraft: post.isDraft
    }
  }
}

import { PostCreatorId, PostId, PostTitle, PostVisibility, Story, StoryBody, TagId } from '../../domain'
import { StoryDatabaseSchema } from '../schemas/StoryDatabaseSchema'
import { PostImageLinkDatabaseSchema } from '../schemas/PostImageLinkDatabaseSchema'
import { StoryReadDatabaseSchema } from '../schemas/StoryReadDatabaseSchema'
import { StoryReadModelDTO } from '../../application/dtos/post/story/StoryReadModelDTO'
import { ImageRoleEnum, PartialExceptFor, validateAndCastEnum, VisibilityEnum } from '@hatsuportal/common'
import { CreatedAtTimestamp, UnixTimestamp } from '@hatsuportal/shared-kernel'
import { CoverImageId } from '../../domain/valueObjects/CoverImageId'

export interface IStoryInfrastructureMapper {
  toStoryInsertRecord(
    story: Story
  ): Omit<
    StoryDatabaseSchema,
    'title' | 'visibility' | 'postType' | 'coverImageId' | 'tagIds' | 'commentIds' | 'createdById' | 'createdAt' | 'updatedAt' | 'isDraft'
  >
  toStoryUpdateRecord(
    story: Story
  ): PartialExceptFor<Omit<StoryDatabaseSchema, 'title' | 'visibility' | 'postType' | 'coverImageId' | 'tagIds' | 'commentIds' | 'isDraft'>, 'id'>
  toImageLinkRow(story: Story): Omit<PostImageLinkDatabaseSchema, 'createdAt'> | null
  toDTO(storyRecord: StoryReadDatabaseSchema): StoryReadModelDTO
  toDomainEntity(storyRecord: StoryDatabaseSchema): Story
}

export class StoryInfrastructureMapper implements IStoryInfrastructureMapper {
  constructor() {}

  toStoryInsertRecord(
    story: Story
  ): Omit<
    StoryDatabaseSchema,
    'title' | 'visibility' | 'postType' | 'coverImageId' | 'tagIds' | 'commentIds' | 'createdById' | 'createdAt' | 'updatedAt' | 'isDraft'
  > {
    return {
      id: story.id.value,
      body: story.body.value
    }
  }

  toStoryUpdateRecord(
    story: Story
  ): PartialExceptFor<Omit<StoryDatabaseSchema, 'title' | 'visibility' | 'postType' | 'coverImageId' | 'tagIds' | 'commentIds' | 'isDraft'>, 'id'> {
    return {
      id: story.id.value,
      body: story.body.value
    }
  }

  toImageLinkRow(story: Story): Omit<PostImageLinkDatabaseSchema, 'createdAt'> | null {
    const hasCoverImage = story.coverImageId && !story.coverImageId.equals(CoverImageId.NOT_SET)
    return hasCoverImage
      ? {
          postId: story.id.value,
          role: ImageRoleEnum.Cover,
          imageId: story.coverImageId!.value
        }
      : null
  }

  toDTO(storyRecord: StoryReadDatabaseSchema): StoryReadModelDTO {
    return {
      id: storyRecord.id,
      visibility: validateAndCastEnum(storyRecord.visibility, VisibilityEnum),
      title: storyRecord.title,
      body: storyRecord.body,
      createdByName: storyRecord.createdByName,
      createdById: storyRecord.createdById,
      createdAt: storyRecord.createdAt,
      updatedAt: storyRecord.updatedAt ?? storyRecord.createdAt,
      coverImageId: storyRecord.coverImageId ?? null,
      tagIds: storyRecord.tagIds,
      commentIds: storyRecord.commentIds,
      isDraft: storyRecord.isDraft
    }
  }

  toDomainEntity(storyRecord: StoryDatabaseSchema): Story {
    return Story.reconstruct({
      id: new PostId(storyRecord.id),
      createdById: new PostCreatorId(storyRecord.createdById),
      visibility: new PostVisibility(validateAndCastEnum(storyRecord.visibility, VisibilityEnum)),
      title: new PostTitle(storyRecord.title),
      body: new StoryBody(storyRecord.body),
      coverImageId: storyRecord.coverImageId ? new CoverImageId(storyRecord.coverImageId) : CoverImageId.NOT_SET,
      tagIds: storyRecord.tagIds.map((id) => new TagId(id)),
      createdAt: new CreatedAtTimestamp(storyRecord.createdAt),
      updatedAt: new UnixTimestamp(storyRecord.updatedAt),
      isDraft: storyRecord.isDraft
    })
  }
}

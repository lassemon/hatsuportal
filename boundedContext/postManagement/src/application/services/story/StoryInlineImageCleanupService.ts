import { ImageRoleEnum } from '@hatsuportal/common'
import { NotFoundError } from '@hatsuportal/platform'
import { IMediaGateway } from '../../acl/mediaManagement/IMediaGateway'
import { IStoryReadRepository } from '../../read/IStoryReadRepository'

/**
 * Deletes a story's inline images from media management once the story no longer uses them.
 * Called after the story's transaction has committed, never in the middle of an edit.
 */
export interface IStoryInlineImageCleanupService {
  /**
   * Deletes the image only if it is an inline image owned by the story and no post image link references it.
   * An image that is already gone counts as deleted.
   */
  deleteInlineImageIfUnreferenced(storyId: string, imageId: string, deletedById: string): Promise<void>
  /**
   * Deletes every inline image the story owns that is not in `inlineImageIdsInUse`.
   * Images uploaded during an edit and removed before saving are cleaned up with this.
   */
  deleteInlineImagesNotInUse(storyId: string, inlineImageIdsInUse: string[], deletedById: string): Promise<void>
}

export class StoryInlineImageCleanupService implements IStoryInlineImageCleanupService {
  constructor(
    private readonly storyReadRepository: IStoryReadRepository,
    private readonly mediaGateway: IMediaGateway
  ) {}

  async deleteInlineImagesNotInUse(storyId: string, inlineImageIdsInUse: string[], deletedById: string): Promise<void> {
    const inlineImageIdsOwnedByStory = await this.mediaGateway.findInlineImageIdsOwnedByStory({ storyId })
    const inlineImageIdsStillInUse = new Set(inlineImageIdsInUse)
    for (const imageId of inlineImageIdsOwnedByStory) {
      if (!inlineImageIdsStillInUse.has(imageId)) {
        await this.deleteInlineImageIfUnreferenced(storyId, imageId, deletedById)
      }
    }
  }

  async deleteInlineImageIfUnreferenced(storyId: string, imageId: string, deletedById: string): Promise<void> {
    const ownership = await this.mediaGateway.findImageOwnership({ imageId })
    const isInlineForThisStory = ownership?.role === ImageRoleEnum.Inline && ownership.ownerEntityId === storyId
    if (!isInlineForThisStory) {
      return
    }

    const referencedImageIds = await this.storyReadRepository.findAllReferencedCoverImageIds()
    if (referencedImageIds.includes(imageId)) {
      return
    }

    try {
      await this.mediaGateway.deleteImage({ deletedById, imageId })
    } catch (error) {
      if (error instanceof NotFoundError) {
        return
      }
      throw error
    }
  }
}

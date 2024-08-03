import { describe, expect, it } from 'vitest'
import { ImageRoleEnum } from '@hatsuportal/common'
import { NotFoundError } from '@hatsuportal/platform'
import * as Fixture from '../../../__test__/testFactory'
import { StoryInlineImageCleanupService } from './StoryInlineImageCleanupService'

describe('StoryInlineImageCleanupService', () => {
  const setup = () => {
    const storyReadRepository = Fixture.storyReadRepositoryMock()
    const mediaGateway = Fixture.mediaGatewayMock()
    const service = new StoryInlineImageCleanupService(storyReadRepository, mediaGateway)
    return { storyReadRepository, mediaGateway, service }
  }

  const mockInlineOwnershipForStory = (mediaGateway: ReturnType<typeof Fixture.mediaGatewayMock>, storyId: string, imageId: string) => {
    mediaGateway.findImageOwnership.mockImplementation(async ({ imageId: requestedId }) => {
      if (requestedId !== imageId) {
        return null
      }
      return {
        imageId,
        role: ImageRoleEnum.Inline,
        ownerEntityId: storyId
      }
    })
  }

  it('deletes the image when it is inline for the story and no post links reference it', async () => {
    const { storyReadRepository, mediaGateway, service } = setup()
    mockInlineOwnershipForStory(mediaGateway, Fixture.sampleStoryId, Fixture.sampleImageId)
    storyReadRepository.findAllReferencedCoverImageIds.mockResolvedValue([])

    await service.deleteInlineImageIfUnreferenced(Fixture.sampleStoryId, Fixture.sampleImageId, Fixture.sampleUserId)

    expect(mediaGateway.findImageOwnership).toHaveBeenCalledWith({ imageId: Fixture.sampleImageId })
    expect(storyReadRepository.findAllReferencedCoverImageIds).toHaveBeenCalled()
    expect(mediaGateway.deleteImage).toHaveBeenCalledWith({
      deletedById: Fixture.sampleUserId,
      imageId: Fixture.sampleImageId
    })
  })

  it('skips delete when the image is still referenced in post_image_links', async () => {
    const { storyReadRepository, mediaGateway, service } = setup()
    mockInlineOwnershipForStory(mediaGateway, Fixture.sampleStoryId, Fixture.sampleImageId)
    storyReadRepository.findAllReferencedCoverImageIds.mockResolvedValue([Fixture.sampleImageId])

    await service.deleteInlineImageIfUnreferenced(Fixture.sampleStoryId, Fixture.sampleImageId, Fixture.sampleUserId)

    expect(mediaGateway.deleteImage).not.toHaveBeenCalled()
  })

  it('skips delete when ownership is missing', async () => {
    const { storyReadRepository, mediaGateway, service } = setup()
    mediaGateway.findImageOwnership.mockResolvedValue(null)
    storyReadRepository.findAllReferencedCoverImageIds.mockResolvedValue([])

    await service.deleteInlineImageIfUnreferenced(Fixture.sampleStoryId, Fixture.sampleImageId, Fixture.sampleUserId)

    expect(storyReadRepository.findAllReferencedCoverImageIds).not.toHaveBeenCalled()
    expect(mediaGateway.deleteImage).not.toHaveBeenCalled()
  })

  it('skips delete when the image is not inline for this story', async () => {
    const { storyReadRepository, mediaGateway, service } = setup()
    mediaGateway.findImageOwnership.mockResolvedValue({
      imageId: Fixture.sampleImageId,
      role: ImageRoleEnum.Cover,
      ownerEntityId: Fixture.sampleStoryId
    })
    storyReadRepository.findAllReferencedCoverImageIds.mockResolvedValue([])

    await service.deleteInlineImageIfUnreferenced(Fixture.sampleStoryId, Fixture.sampleImageId, Fixture.sampleUserId)

    expect(storyReadRepository.findAllReferencedCoverImageIds).not.toHaveBeenCalled()
    expect(mediaGateway.deleteImage).not.toHaveBeenCalled()
  })

  it('skips delete when inline image belongs to a different story', async () => {
    const { storyReadRepository, mediaGateway, service } = setup()
    mediaGateway.findImageOwnership.mockResolvedValue({
      imageId: Fixture.sampleImageId,
      role: ImageRoleEnum.Inline,
      ownerEntityId: 'other-story-id'
    })
    storyReadRepository.findAllReferencedCoverImageIds.mockResolvedValue([])

    await service.deleteInlineImageIfUnreferenced(Fixture.sampleStoryId, Fixture.sampleImageId, Fixture.sampleUserId)

    expect(storyReadRepository.findAllReferencedCoverImageIds).not.toHaveBeenCalled()
    expect(mediaGateway.deleteImage).not.toHaveBeenCalled()
  })

  it('treats NotFoundError from delete as idempotent success', async () => {
    const { storyReadRepository, mediaGateway, service } = setup()
    mockInlineOwnershipForStory(mediaGateway, Fixture.sampleStoryId, Fixture.sampleImageId)
    storyReadRepository.findAllReferencedCoverImageIds.mockResolvedValue([])
    mediaGateway.deleteImage.mockRejectedValue(new NotFoundError('Image not found'))

    await expect(
      service.deleteInlineImageIfUnreferenced(Fixture.sampleStoryId, Fixture.sampleImageId, Fixture.sampleUserId)
    ).resolves.toBeUndefined()
  })

  describe('deleteInlineImagesNotInUse', () => {
    const mockInlineOwnershipOfStoryForEveryImage = (mediaGateway: ReturnType<typeof Fixture.mediaGatewayMock>, storyId: string) => {
      mediaGateway.findImageOwnership.mockImplementation(async ({ imageId }) => ({
        imageId,
        role: ImageRoleEnum.Inline,
        ownerEntityId: storyId
      }))
    }

    it('deletes owned inline images the saved body never referenced, such as uploads removed before saving', async () => {
      const { storyReadRepository, mediaGateway, service } = setup()
      const uploadedAndRemovedBeforeSaveImageId = 'uploaded-and-removed-before-save-image-id'
      const imageInUseId = 'image-in-use-id'
      mediaGateway.findInlineImageIdsOwnedByStory.mockResolvedValue([uploadedAndRemovedBeforeSaveImageId, imageInUseId])
      mockInlineOwnershipOfStoryForEveryImage(mediaGateway, Fixture.sampleStoryId)
      storyReadRepository.findAllReferencedCoverImageIds.mockResolvedValue([])

      await service.deleteInlineImagesNotInUse(Fixture.sampleStoryId, [imageInUseId], Fixture.sampleUserId)

      expect(mediaGateway.findInlineImageIdsOwnedByStory).toHaveBeenCalledWith({ storyId: Fixture.sampleStoryId })
      expect(mediaGateway.deleteImage).toHaveBeenCalledTimes(1)
      expect(mediaGateway.deleteImage).toHaveBeenCalledWith({
        deletedById: Fixture.sampleUserId,
        imageId: uploadedAndRemovedBeforeSaveImageId
      })
    })

    it('deletes every owned inline image when none is in use', async () => {
      const { storyReadRepository, mediaGateway, service } = setup()
      mediaGateway.findInlineImageIdsOwnedByStory.mockResolvedValue(['first-image-id', 'second-image-id'])
      mockInlineOwnershipOfStoryForEveryImage(mediaGateway, Fixture.sampleStoryId)
      storyReadRepository.findAllReferencedCoverImageIds.mockResolvedValue([])

      await service.deleteInlineImagesNotInUse(Fixture.sampleStoryId, [], Fixture.sampleUserId)

      expect(mediaGateway.deleteImage).toHaveBeenCalledTimes(2)
    })

    it('deletes nothing when every owned inline image is still in use', async () => {
      const { mediaGateway, service } = setup()
      mediaGateway.findInlineImageIdsOwnedByStory.mockResolvedValue([Fixture.sampleImageId])

      await service.deleteInlineImagesNotInUse(Fixture.sampleStoryId, [Fixture.sampleImageId], Fixture.sampleUserId)

      expect(mediaGateway.findImageOwnership).not.toHaveBeenCalled()
      expect(mediaGateway.deleteImage).not.toHaveBeenCalled()
    })
  })

  it('propagates unexpected delete failures', async () => {
    const { storyReadRepository, mediaGateway, service } = setup()
    mockInlineOwnershipForStory(mediaGateway, Fixture.sampleStoryId, Fixture.sampleImageId)
    storyReadRepository.findAllReferencedCoverImageIds.mockResolvedValue([])
    mediaGateway.deleteImage.mockRejectedValue(new Error('storage failed'))

    await expect(
      service.deleteInlineImageIfUnreferenced(Fixture.sampleStoryId, Fixture.sampleImageId, Fixture.sampleUserId)
    ).rejects.toThrow('storage failed')
  })
})

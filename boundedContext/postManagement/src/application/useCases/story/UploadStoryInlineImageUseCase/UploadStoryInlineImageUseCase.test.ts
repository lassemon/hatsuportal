import { describe, expect, it, vi } from 'vitest'
import { UploadStoryInlineImageUseCase } from './UploadStoryInlineImageUseCase'
import * as Fixture from '../../../../__test__/testFactory'

describe('UploadStoryInlineImageUseCase', () => {
  it('stages metadata, promotes, and reports the new image id', async () => {
    const mediaGateway = Fixture.mediaGatewayMock()
    const unitOfWork = Fixture.unitOfWorkMock(Fixture.domainEventServiceMock())
    const useCase = new UploadStoryInlineImageUseCase(mediaGateway, unitOfWork)
    const imageUploaded = vi.fn()

    await useCase.execute({
      uploadedById: Fixture.sampleUserId,
      storyId: Fixture.sampleStoryId,
      image: { mimeType: 'image/png', size: 100, base64: 'data:image/png;base64,AAA' },
      imageUploaded
    })

    expect(mediaGateway.prepareStagedImageFile).toHaveBeenCalledTimes(1)
    expect(mediaGateway.registerPreparedStagedImageFileRollbackCleanup).toHaveBeenCalledTimes(1)
    expect(mediaGateway.saveStagedImageMetadata).toHaveBeenCalledTimes(1)
    expect(mediaGateway.promoteImageVersion).toHaveBeenCalledTimes(1)
    expect(imageUploaded).toHaveBeenCalledWith({ imageId: expect.any(String) })
  })
})

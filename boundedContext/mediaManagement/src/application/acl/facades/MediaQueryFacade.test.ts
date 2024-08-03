import { describe, expect, it, vi } from 'vitest'
import { NotFoundError } from '@hatsuportal/platform'
import { EntityTypeEnum, ImageRoleEnum } from '@hatsuportal/common'
import { mediaV1 } from '@hatsuportal/bounded-context-service-contracts'
import { IImageRepository } from '../../repositories/IImageRepository'
import { MediaQueryFacade } from './MediaQueryFacade'
import { MediaQueryMapper } from './mappers/MediaQueryMapper'
import * as Fixture from '../../../__test__/testFactory'

describe('MediaQueryFacade', () => {
  const setup = () => {
    const imageLookupService = {
      findById: vi.fn(),
      findByIdForDelete: vi.fn(),
      findByIdAndVersionId: vi.fn()
    }
    const imageRepository = {
      findImageOwnership: vi.fn(),
      findImageIdsOwnedByEntity: vi.fn()
    }
    const mediaQueryMapper = new MediaQueryMapper()
    const facade = new MediaQueryFacade(imageLookupService, imageRepository as unknown as IImageRepository, mediaQueryMapper)
    return { imageLookupService, imageRepository, facade }
  }

  it('returns image contract when image exists', async () => {
    const { imageLookupService, facade } = setup()
    const image = Fixture.imageMock()
    imageLookupService.findById.mockResolvedValue(image)

    const result = await facade.getImageById({ imageId: Fixture.sampleImageId })

    expect(result.kind).toBe(mediaV1.MediaKindContract.Image)
    expect(result.id).toBe(Fixture.sampleImageId)
    expect(result.storageKey).toBe(Fixture.sampleImageStorageKey)
  })

  it('throws NotFoundError when image is missing', async () => {
    const { imageLookupService, facade } = setup()
    imageLookupService.findById.mockResolvedValue(null)

    await expect(facade.getImageById({ imageId: Fixture.sampleImageId })).rejects.toBeInstanceOf(NotFoundError)
  })

  it('returns image ownership when repository finds metadata', async () => {
    const { imageRepository, facade } = setup()
    imageRepository.findImageOwnership.mockResolvedValue({
      imageId: Fixture.sampleImageId,
      role: 'inline',
      ownerEntityId: '00000000-0000-4000-8000-000000000001'
    })

    const result = await facade.findImageOwnership({ imageId: Fixture.sampleImageId })

    expect(result).toEqual({
      imageId: Fixture.sampleImageId,
      role: 'inline',
      ownerEntityId: '00000000-0000-4000-8000-000000000001'
    })
  })

  it('returns the image ids the repository finds for the owning entity and role', async () => {
    const { imageRepository, facade } = setup()
    imageRepository.findImageIdsOwnedByEntity.mockResolvedValue([Fixture.sampleImageId])

    const result = await facade.findImageIdsOwnedByEntity({
      ownerEntityType: EntityTypeEnum.Story,
      ownerEntityId: '00000000-0000-4000-8000-000000000001',
      role: ImageRoleEnum.Inline
    })

    expect(imageRepository.findImageIdsOwnedByEntity).toHaveBeenCalledWith(
      EntityTypeEnum.Story,
      '00000000-0000-4000-8000-000000000001',
      ImageRoleEnum.Inline
    )
    expect(result).toEqual([Fixture.sampleImageId])
  })

  it('propagates lookup rejection without wrapping as NotFoundError', async () => {
    const { imageLookupService, facade } = setup()
    const storageError = new Error('storage file missing')
    imageLookupService.findById.mockRejectedValue(storageError)

    await expect(facade.getImageById({ imageId: Fixture.sampleImageId })).rejects.toThrow(storageError)
  })
})

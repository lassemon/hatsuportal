import { describe, expect, it, vi } from 'vitest'
import { NotFoundError } from '@hatsuportal/platform'
import { ImageRoleEnum, unixtimeNow } from '@hatsuportal/common'
import { DeleteImageUseCase, IImageRepository } from '@hatsuportal/media-management'
import { IStoryReadRepository } from '@hatsuportal/post-management'
import { IUserReadRepository, SystemUserId } from '@hatsuportal/user-management'
import { UnreferencedImageCleaner } from './UnreferencedImageCleaner'

describe('UnreferencedImageCleaner', () => {
  const setup = () => {
    const imageRepository = {
      findAllCleanupCandidates: vi.fn().mockResolvedValue([
        { id: 'image-a', role: ImageRoleEnum.Cover, createdAt: 0 },
        { id: 'image-b', role: ImageRoleEnum.Cover, createdAt: 0 },
        { id: 'image-c', role: ImageRoleEnum.Cover, createdAt: unixtimeNow() },
        { id: 'image-inline-young', role: ImageRoleEnum.Inline, createdAt: unixtimeNow() },
        { id: 'image-inline-old', role: ImageRoleEnum.Inline, createdAt: 0 }
      ])
    } as unknown as IImageRepository
    const storyReadRepository = {
      findAllReferencedCoverImageIds: vi.fn().mockResolvedValue(['image-b'])
    } as unknown as IStoryReadRepository
    const userReadRepository = {
      findAllReferencedProfileImageIds: vi.fn().mockResolvedValue(['image-c'])
    } as unknown as IUserReadRepository
    const deleteImageUseCase = {
      execute: vi.fn().mockResolvedValue(undefined)
    } as unknown as DeleteImageUseCase
    const cleanupLock = {
      tryAcquire: vi.fn().mockResolvedValue(true),
      release: vi.fn().mockResolvedValue(undefined)
    }

    const cleaner = new UnreferencedImageCleaner(
      imageRepository,
      storyReadRepository,
      userReadRepository,
      deleteImageUseCase,
      new SystemUserId(),
      10 * 60 * 1000,
      48 * 60 * 60 * 1000,
      cleanupLock
    )

    return { imageRepository, storyReadRepository, userReadRepository, deleteImageUseCase, cleanupLock, cleaner }
  }

  it('deletes images that are old enough and not referenced by story cover or profile links', async () => {
    const { deleteImageUseCase, cleaner } = setup()
    const execute = vi.mocked(deleteImageUseCase.execute)

    await cleaner.cleanUnreferencedImages()

    expect(execute).toHaveBeenCalledTimes(2)
    expect(execute).toHaveBeenCalledWith(
      expect.objectContaining({
        deletedById: new SystemUserId().value,
        deleteImageInput: { imageId: 'image-a' }
      })
    )
    expect(execute).toHaveBeenCalledWith(
      expect.objectContaining({
        deleteImageInput: { imageId: 'image-inline-old' }
      })
    )
    expect(execute).not.toHaveBeenCalledWith(
      expect.objectContaining({
        deleteImageInput: { imageId: 'image-inline-young' }
      })
    )
  })

  it('skips cleanup when the advisory lock is unavailable', async () => {
    const { deleteImageUseCase, cleanupLock, cleaner } = setup()
    const execute = vi.mocked(deleteImageUseCase.execute)
    cleanupLock.tryAcquire.mockResolvedValue(false)

    await cleaner.cleanUnreferencedImages()

    expect(execute).not.toHaveBeenCalled()
    expect(cleanupLock.release).not.toHaveBeenCalled()
  })

  it('continues when delete reports the image is already gone', async () => {
    const { deleteImageUseCase, cleaner } = setup()
    vi.mocked(deleteImageUseCase.execute).mockRejectedValue(new NotFoundError('Image not found'))

    await expect(cleaner.cleanUnreferencedImages()).resolves.toBeUndefined()
  })

  it('uses shorter grace for cover than for inline when ages are in unix seconds', async () => {
    const elevenMinutesAgoSec = unixtimeNow({ substract: { minutes: 11 } })
    const imageRepository = {
      findAllCleanupCandidates: vi.fn().mockResolvedValue([
        { id: 'cover-11m', role: ImageRoleEnum.Cover, createdAt: elevenMinutesAgoSec },
        { id: 'inline-11m', role: ImageRoleEnum.Inline, createdAt: elevenMinutesAgoSec }
      ])
    } as unknown as IImageRepository
    const storyReadRepository = {
      findAllReferencedCoverImageIds: vi.fn().mockResolvedValue([])
    } as unknown as IStoryReadRepository
    const userReadRepository = {
      findAllReferencedProfileImageIds: vi.fn().mockResolvedValue([])
    } as unknown as IUserReadRepository
    const deleteImageUseCase = {
      execute: vi.fn().mockResolvedValue(undefined)
    } as unknown as DeleteImageUseCase
    const cleanupLock = {
      tryAcquire: vi.fn().mockResolvedValue(true),
      release: vi.fn().mockResolvedValue(undefined)
    }
    const cleaner = new UnreferencedImageCleaner(
      imageRepository,
      storyReadRepository,
      userReadRepository,
      deleteImageUseCase,
      new SystemUserId(),
      10 * 60 * 1000,
      48 * 60 * 60 * 1000,
      cleanupLock
    )

    await cleaner.cleanUnreferencedImages()

    expect(deleteImageUseCase.execute).toHaveBeenCalledWith(expect.objectContaining({ deleteImageInput: { imageId: 'cover-11m' } }))
    expect(deleteImageUseCase.execute).not.toHaveBeenCalledWith(expect.objectContaining({ deleteImageInput: { imageId: 'inline-11m' } }))
  })
})

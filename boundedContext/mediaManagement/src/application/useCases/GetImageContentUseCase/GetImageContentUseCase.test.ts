import { describe, expect, it, vi } from 'vitest'
import { NotFoundError } from '@hatsuportal/platform'
import { GetImageContentUseCase } from './GetImageContentUseCase'
import { IImageRepository } from '../../repositories/IImageRepository'
import { IImageStorageService } from '../../services/IImageStorageService'
import * as Fixture from '../../../__test__/testFactory'

describe('GetImageContentUseCase', () => {
  const setup = () => {
    const imageRepository = {
      findById: vi.fn()
    } as unknown as IImageRepository
    const imageStorageService = {
      getImage: vi.fn()
    } as unknown as IImageStorageService
    const useCase = new GetImageContentUseCase(imageRepository, imageStorageService)
    return { imageRepository, imageStorageService, useCase }
  }

  it('returns mime type and buffer when image is promoted and storage has bytes', async () => {
    const { imageRepository, imageStorageService, useCase } = setup()
    vi.mocked(imageRepository.findById).mockResolvedValue({
      ...Fixture.imageMetadataDTO(),
      mimeType: 'image/png'
    })
    vi.mocked(imageStorageService.getImage).mockResolvedValue('data:image/png;base64,QUJD')

    const imageContentFound = vi.fn()
    await useCase.execute({ imageId: Fixture.sampleImageId, imageContentFound })

    expect(imageContentFound).toHaveBeenCalledWith({
      mimeType: 'image/png',
      content: Buffer.from('QUJD', 'base64')
    })
  })

  it('throws NotFoundError when image metadata is missing', async () => {
    const { imageRepository, useCase } = setup()
    vi.mocked(imageRepository.findById).mockResolvedValue(null)

    await expect(
      useCase.execute({ imageId: Fixture.sampleImageId, imageContentFound: vi.fn() })
    ).rejects.toBeInstanceOf(NotFoundError)
  })

  it('throws NotFoundError when image has no promoted storage key', async () => {
    const { imageRepository, useCase } = setup()
    vi.mocked(imageRepository.findById).mockResolvedValue(null)

    await expect(
      useCase.execute({ imageId: Fixture.sampleImageId, imageContentFound: vi.fn() })
    ).rejects.toBeInstanceOf(NotFoundError)
  })
})

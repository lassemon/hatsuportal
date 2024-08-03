import { mediaV1 } from '@hatsuportal/bounded-context-service-contracts'
import { EntityTypeEnum, ImageRoleEnum } from '@hatsuportal/common'
import { ImageId } from '../../../domain'
import { IMediaQueryMapper } from './mappers/MediaQueryMapper'
import { NotFoundError } from '@hatsuportal/platform'
import { IImageLookupService } from '../../services/image/ImageLookupService'
import { IImageRepository } from '../../repositories/IImageRepository'

export class MediaQueryFacade implements mediaV1.IMediaQueryFacade {
  constructor(
    private readonly imageLookupService: IImageLookupService,
    private readonly imageRepository: IImageRepository,
    private readonly mediaQueryMapper: IMediaQueryMapper
  ) {}

  async getImageById(params: { imageId: string }): Promise<mediaV1.ImageContract> {
    const image = await this.imageLookupService.findById(new ImageId(params.imageId))
    if (!image) {
      throw new NotFoundError(`Image '${params.imageId}' not found`)
    }
    return this.mediaQueryMapper.toImageContract(image)
  }

  async findImageOwnership(params: { imageId: string }): Promise<mediaV1.ImageOwnership | null> {
    const ownership = await this.imageRepository.findImageOwnership(new ImageId(params.imageId))
    if (!ownership) return null
    return {
      imageId: ownership.imageId,
      role: ownership.role,
      ownerEntityId: ownership.ownerEntityId
    }
  }

  async findImageIdsOwnedByEntity(params: {
    ownerEntityType: EntityTypeEnum
    ownerEntityId: string
    role: ImageRoleEnum
  }): Promise<string[]> {
    return await this.imageRepository.findImageIdsOwnedByEntity(params.ownerEntityType, params.ownerEntityId, params.role)
  }

  /*async searchImages(params: { query: string; limit?: number }): Promise<mediaV1.ImageContract[]> {
    const images = await this.imageRepository.findByQuery(params.query, params.limit)
    return images.map((image) => this.mediaQueryMapper.toDTO(image))
  }*/
}

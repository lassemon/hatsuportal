import { mediaV1 } from '@hatsuportal/bounded-context-service-contracts'
import { EntityTypeEnum, ImageRoleEnum } from '@hatsuportal/common'
import { IMediaGateway } from '../../../../application/acl/mediaManagement/IMediaGateway'
import { ImageAttachmentReadModelDTO } from '../../../../application/dtos/image/ImageAttachmentReadModelDTO'
import { IMediaGatewayMapper } from '../../../../application/acl/mediaManagement/mappers/IMediaGatewayMapper'
import { ApplicationError, EntityLoadError, EntityLoadResult } from '@hatsuportal/platform'

export class MediaGateway implements IMediaGateway {
  constructor(
    private readonly mediaQueryFacade: mediaV1.IMediaQueryFacade,
    private readonly mediaCommandFacade: mediaV1.IMediaCommandFacade,
    private readonly mediaGatewayMapper: IMediaGatewayMapper
  ) {}

  async findImageOwnership(params: { imageId: string }): Promise<mediaV1.ImageOwnership | null> {
    return this.mediaQueryFacade.findImageOwnership(params)
  }

  async findInlineImageIdsOwnedByStory(params: { storyId: string }): Promise<string[]> {
    return this.mediaQueryFacade.findImageIdsOwnedByEntity({
      ownerEntityType: EntityTypeEnum.Story,
      ownerEntityId: params.storyId,
      role: ImageRoleEnum.Inline
    })
  }

  async getImageById(params: { imageId: string }): Promise<EntityLoadResult<ImageAttachmentReadModelDTO, EntityLoadError>> {
    try {
      const image = await this.mediaQueryFacade.getImageById(params)
      return EntityLoadResult.success(this.mediaGatewayMapper.toAttachmentReadModelDTO(image))
    } catch (error) {
      if (error instanceof Error) {
        return EntityLoadResult.failure(new EntityLoadError({ entityId: params.imageId, error }))
      } else {
        return EntityLoadResult.failure(
          new EntityLoadError({
            entityId: params.imageId,
            error: new ApplicationError({ message: 'Unknown error occurred', cause: error })
          })
        )
      }
    }
  }

  async prepareStagedImageFile(command: mediaV1.CreateStagedImageCommand): Promise<mediaV1.PreparedStagedImageContract> {
    return this.mediaCommandFacade.prepareStagedImageFile(command)
  }

  async registerPreparedStagedImageFileRollbackCleanup(prepared: mediaV1.PreparedStagedImageContract): Promise<void> {
    return this.mediaCommandFacade.registerPreparedStagedImageFileRollbackCleanup(prepared)
  }

  async saveStagedImageMetadata(prepared: mediaV1.PreparedStagedImageContract): Promise<void> {
    return this.mediaCommandFacade.saveStagedImageMetadata(prepared)
  }

  async createStagedImageVersion(command: mediaV1.CreateStagedImageCommand): Promise<mediaV1.CreateStagedImageVersionResult> {
    return this.mediaCommandFacade.createStagedImageVersion(command)
  }

  async promoteImageVersion(command: mediaV1.PromoteImageVersionCommand): Promise<void> {
    return this.mediaCommandFacade.promoteImageVersion(command)
  }

  async deleteImage(command: mediaV1.DeleteImageCommand): Promise<void> {
    return this.mediaCommandFacade.deleteImage(command)
  }
}

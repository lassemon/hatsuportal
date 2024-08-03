import { mediaV1 } from '@hatsuportal/bounded-context-service-contracts'
import { EntityLoadError, EntityLoadResult } from '@hatsuportal/platform'
import { ImageAttachmentReadModelDTO } from '../../dtos/image/ImageAttachmentReadModelDTO'

export interface IMediaGateway {
  getImageById(params: { imageId: string }): Promise<EntityLoadResult<ImageAttachmentReadModelDTO, EntityLoadError>>
  findImageOwnership(params: { imageId: string }): Promise<mediaV1.ImageOwnership | null>
  /** Ids of every inline image owned by the story, including uploads its saved body does not reference yet. */
  findInlineImageIdsOwnedByStory(params: { storyId: string }): Promise<string[]>
  prepareStagedImageFile(command: mediaV1.CreateStagedImageCommand): Promise<mediaV1.PreparedStagedImageContract>
  registerPreparedStagedImageFileRollbackCleanup(prepared: mediaV1.PreparedStagedImageContract): Promise<void>
  saveStagedImageMetadata(prepared: mediaV1.PreparedStagedImageContract): Promise<void>
  createStagedImageVersion(command: mediaV1.CreateStagedImageCommand): Promise<mediaV1.CreateStagedImageVersionResult>
  promoteImageVersion(command: mediaV1.PromoteImageVersionCommand): Promise<void>
  deleteImage(command: mediaV1.DeleteImageCommand): Promise<void>
}

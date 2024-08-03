import { EntityTypeEnum, ImageRoleEnum } from '@hatsuportal/common'
import { ImageContract, ImageOwnership } from './contracts'

export interface IMediaQueryFacade {
  getImageById(params: { imageId: string }): Promise<ImageContract>
  findImageOwnership(params: { imageId: string }): Promise<ImageOwnership | null>
  /** Ids of the images with a current version that the given entity owns in the given role. */
  findImageIdsOwnedByEntity(params: { ownerEntityType: EntityTypeEnum; ownerEntityId: string; role: ImageRoleEnum }): Promise<string[]>
  //searchImages(params: { query: string; limit?: number }): Promise<ImageContract[]>
  //getVideoById(params: { videoId: string }): Promise<VideoContract>
  //searchImages(params: { query: string; limit?: number }): Promise<ImageContract[]>
  //searchVideos(params: { query: string; limit?: number }): Promise<VideoContract[]>
  //getMediaById(params: { mediaId: string }): Promise<MediaContract>
  //searchMedia(params: { query: string; limit?: number }): Promise<MediaContract[]>
  // expand later possibly
}

import { FetchOptions, ImageWithRelationsResponse } from '@hatsuportal/contracts'

export interface IImageHttpClient {
  contentUrl(imageId: string): string
  findById(imageId: string, options?: FetchOptions): Promise<ImageWithRelationsResponse>
}

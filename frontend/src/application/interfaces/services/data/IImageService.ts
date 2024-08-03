import { FetchOptions } from '@hatsuportal/contracts'
import { ImageViewModel } from 'ui/entities/image/model/ImageViewModel'

export interface IImageService {
  contentUrl(imageId: string): string
  findById(imageId: string, options?: FetchOptions): Promise<ImageViewModel>
}

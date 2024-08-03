import { FetchOptions } from '@hatsuportal/contracts'
import { IImageHttpClient, IImageService, IImageViewModelMapper } from 'application/interfaces'
import { ImageViewModel } from 'ui/entities/image/model/ImageViewModel'

export class ImageService implements IImageService {
  constructor(
    private readonly imageHttpClient: IImageHttpClient,
    private readonly imageViewModelMapper: IImageViewModelMapper
  ) {}

  public contentUrl(imageId: string): string {
    return this.imageHttpClient.contentUrl(imageId)
  }

  public async findById(imageId: string, options?: FetchOptions): Promise<ImageViewModel> {
    const response = await this.imageHttpClient.findById(imageId, options)
    return this.imageViewModelMapper.toViewModel(response)
  }
}

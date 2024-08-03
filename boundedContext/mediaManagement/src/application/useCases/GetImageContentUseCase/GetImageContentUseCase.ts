import { IUseCase, IUseCaseOptions, NotFoundError } from '@hatsuportal/platform'
import { NonEmptyString } from '@hatsuportal/shared-kernel'
import { ImageId } from '../../../domain'
import { IImageRepository } from '../../repositories/IImageRepository'
import { IImageStorageService } from '../../services/IImageStorageService'
import { ImageContentDTO } from '../../dtos/ImageContentDTO'

export interface IGetImageContentUseCaseOptions extends IUseCaseOptions {
  imageId: string
  imageContentFound: (content: ImageContentDTO) => void
}

export type IGetImageContentUseCase = IUseCase<IGetImageContentUseCaseOptions>

export class GetImageContentUseCase implements IGetImageContentUseCase {
  constructor(
    private readonly imageRepository: IImageRepository,
    private readonly imageStorageService: IImageStorageService
  ) {}

  async execute({ imageId, imageContentFound }: IGetImageContentUseCaseOptions): Promise<void> {
    const metadata = await this.imageRepository.findById(new ImageId(imageId))
    if (!metadata?.storageKey) {
      throw new NotFoundError(`Image metadata for ${imageId} was NotFound from the database.`)
    }

    const storedPayload = await this.imageStorageService.getImage(new NonEmptyString(metadata.storageKey))
    const content = this.bufferFromStoragePayload(storedPayload)
    imageContentFound({ mimeType: metadata.mimeType, content })
  }

  private bufferFromStoragePayload(payload: string): Buffer {
    const dataUrlMatch = payload.match(/^data:(.+);base64,(.*)$/)
    const base64Payload = dataUrlMatch ? dataUrlMatch[2] : payload
    return Buffer.from(base64Payload, 'base64')
  }
}

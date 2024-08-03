import { EntityTypeEnum, ImageRoleEnum } from '@hatsuportal/common'
import { IUseCase, IUseCaseOptions, IUnitOfWork } from '@hatsuportal/platform'
import { IMediaGateway } from '../../../acl/mediaManagement/IMediaGateway'

export interface UploadStoryInlineImageInputDTO {
  mimeType: string
  size: number
  base64: string
}

export interface IUploadStoryInlineImageUseCaseOptions extends IUseCaseOptions {
  uploadedById: string
  storyId: string
  image: UploadStoryInlineImageInputDTO
  imageUploaded: (result: { imageId: string }) => void
}

export type IUploadStoryInlineImageUseCase = IUseCase<IUploadStoryInlineImageUseCaseOptions>

export class UploadStoryInlineImageUseCase implements IUploadStoryInlineImageUseCase {
  constructor(
    private readonly mediaGateway: IMediaGateway,
    private readonly unitOfWork: IUnitOfWork
  ) {}

  async execute({ uploadedById, storyId, image, imageUploaded }: IUploadStoryInlineImageUseCaseOptions) {
    const preparedImage = await this.mediaGateway.prepareStagedImageFile({
      ownerEntityType: EntityTypeEnum.Story,
      ownerEntityId: storyId,
      role: ImageRoleEnum.Inline,
      mimeType: image.mimeType,
      size: image.size,
      base64: image.base64,
      createdById: uploadedById
    })

    await this.unitOfWork.execute(async () => {
      await this.mediaGateway.registerPreparedStagedImageFileRollbackCleanup(preparedImage)
      await this.mediaGateway.saveStagedImageMetadata(preparedImage)
      // Media staging only; no post-management aggregates in this transaction.
      return []
    })

    await this.mediaGateway.promoteImageVersion({
      promotedById: uploadedById,
      imageId: preparedImage.imageId,
      stagedVersionId: preparedImage.stagedVersionId
    })

    imageUploaded({ imageId: preparedImage.imageId })
  }
}

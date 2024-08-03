import {
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  UseCaseWithValidation
} from '@hatsuportal/platform'
import { Logger } from '@hatsuportal/platform'
import { NonEmptyString, PositiveInteger } from '@hatsuportal/shared-kernel'
import { PostId } from '../../../../domain'
import { IUserGateway } from '../../../acl/userManagement/IUserGateway'
import { UserReadModelDTO } from '../../../dtos/user/UserReadModelDTO'
import { IStoryAuthorizationService } from '../../../authorization/services/StoryAuthorizationService'
import { IStoryReadRepository } from '../../../read/IStoryReadRepository'
import { StoryReadModelDTO } from '../../../dtos'
import {
  IUploadStoryInlineImageUseCase,
  IUploadStoryInlineImageUseCaseOptions
} from './UploadStoryInlineImageUseCase'

const logger = new Logger('UploadStoryInlineImageUseCaseWithValidation')

export class UploadStoryInlineImageUseCaseWithValidation
  extends UseCaseWithValidation<IUploadStoryInlineImageUseCaseOptions>
  implements IUploadStoryInlineImageUseCase
{
  constructor(
    private readonly useCase: IUploadStoryInlineImageUseCase,
    private readonly userGateway: IUserGateway,
    private readonly storyRepository: IStoryReadRepository,
    private readonly authorizationService: IStoryAuthorizationService
  ) {
    super(logger)
  }

  async execute(options: IUploadStoryInlineImageUseCaseOptions): Promise<void> {
    this.logger.debug('Validating UploadStoryInlineImageUseCase arguments')
    const domainRulesValid = this.validateDomainRules(options)

    const userLoadResult = await this.userGateway.getUserById({ userId: options.uploadedById })
    if (userLoadResult.isFailed()) throw new AuthenticationError('Not logged in.')
    const loggedInUser = userLoadResult.value

    const existingStory = await this.storyRepository.findById(new PostId(options.storyId))
    if (!existingStory) {
      throw new NotFoundError(`Cannot upload inline image for story with id ${options.storyId} because it does not exist.`)
    }

    const valid = this.validateAuthorization(loggedInUser, existingStory) && domainRulesValid

    if (valid) await this.useCase.execute(options)
  }

  private validateAuthorization(loggedInUser: UserReadModelDTO, existingStory: StoryReadModelDTO): boolean {
    const authorizationResult = this.authorizationService.canUpdateStory(loggedInUser, existingStory)
    if (!authorizationResult.allowed) throw new AuthorizationError(authorizationResult.reason)

    return true
  }

  private validateDomainRules(options: IUploadStoryInlineImageUseCaseOptions): boolean {
    return (
      this.testArgumentInstance(PostId, 'storyId', options) &&
      this.testArgumentInstance(NonEmptyString, 'image.mimeType', options) &&
      this.testArgumentInstance(PositiveInteger, 'image.size', options) &&
      this.testArgumentInstance(NonEmptyString, 'image.base64', options)
    )
  }
}

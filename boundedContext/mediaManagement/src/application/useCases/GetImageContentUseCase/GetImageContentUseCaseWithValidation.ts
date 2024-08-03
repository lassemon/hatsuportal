import { Logger } from '@hatsuportal/platform'
import { UseCaseWithValidation } from '@hatsuportal/platform'
import { IGetImageContentUseCase, IGetImageContentUseCaseOptions } from './GetImageContentUseCase'
import { ImageId } from '../../../domain'

const logger = new Logger('GetImageContentUseCaseWithValidation')

export class GetImageContentUseCaseWithValidation extends UseCaseWithValidation<IGetImageContentUseCaseOptions> implements IGetImageContentUseCase {
  constructor(private readonly useCase: IGetImageContentUseCase) {
    super(logger)
  }

  async execute(options: IGetImageContentUseCaseOptions): Promise<void> {
    this.logger.debug('Validating GetImageContentUseCase arguments')

    const valid = this.validateDomainRules(options)
    if (valid) await this.useCase.execute(options)
  }

  private validateDomainRules(options: IGetImageContentUseCaseOptions): boolean {
    this.testArgumentInstance(ImageId, 'imageId', options)

    return true
  }
}

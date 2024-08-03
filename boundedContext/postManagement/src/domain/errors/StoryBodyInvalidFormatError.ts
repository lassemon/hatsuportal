import { DomainError } from '@hatsuportal/shared-kernel'

export class StoryBodyInvalidFormatError extends DomainError {
  constructor(message = 'Story body is not a valid story document.') {
    super(message)
  }
}

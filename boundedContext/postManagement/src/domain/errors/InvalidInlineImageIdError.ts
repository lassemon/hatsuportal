import { InvalidUniqueIdError } from '@hatsuportal/shared-kernel'

export class InvalidInlineImageIdError extends InvalidUniqueIdError {
  constructor(message?: unknown) {
    super(message || 'Invalid inline image id')
  }
}

import { InvalidInlineImageIdError } from '../errors/InvalidInlineImageIdError'
import { UniqueId } from '@hatsuportal/shared-kernel'

export class InlineImageId extends UniqueId {
  constructor(value: string) {
    try {
      super(value)
    } catch (error) {
      throw new InvalidInlineImageIdError(error)
    }
  }
}

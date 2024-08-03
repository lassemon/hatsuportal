import { InputLimits } from '@hatsuportal/contracts'
import { isNonStringOrEmpty } from '@hatsuportal/common'
import { NonEmptyString } from '@hatsuportal/shared-kernel'
import { StoryBodyEmptyError } from '../errors/StoryBodyEmptyError'
import { StoryBodyInvalidFormatError } from '../errors/StoryBodyInvalidFormatError'
import { StoryBodyTooLongError } from '../errors/StoryBodyTooLongError'
import { InlineImageId } from './InlineImageId'
import { StoryBodyDocument } from './StoryBodyDocument'

export class StoryBody extends NonEmptyString {
  public readonly inlineImageIds: InlineImageId[]

  constructor(raw: string) {
    if (typeof raw !== 'string') {
      throw new StoryBodyEmptyError(`Value '${raw}' is not a valid story body.`)
    }

    const value = raw.trim()
    if (isNonStringOrEmpty(value)) {
      throw new StoryBodyEmptyError(`Value '${raw}' is not a valid story body.`)
    }
    if (value.length > InputLimits.storyBody) {
      throw new StoryBodyTooLongError(`Story body must be at most ${InputLimits.storyBody} characters.`)
    }

    const document = StoryBodyDocument.parseOrNull(value)
    if (!document) {
      throw new StoryBodyInvalidFormatError()
    }
    if (!document.hasVisibleContent) {
      throw new StoryBodyEmptyError('Story body has no text or images.')
    }

    super(value)
    this.inlineImageIds = document.inlineImageIds
  }

  override equals(other: unknown): boolean {
    return other instanceof StoryBody && this.value === other.value
  }

  override toString(): string {
    return this.value
  }
}

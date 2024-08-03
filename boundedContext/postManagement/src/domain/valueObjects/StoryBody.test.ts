import { InputLimits } from '@hatsuportal/contracts'
import { describe, expect, it } from 'vitest'
import { StoryBodyEmptyError } from '../errors/StoryBodyEmptyError'
import { StoryBodyInvalidFormatError } from '../errors/StoryBodyInvalidFormatError'
import { StoryBodyTooLongError } from '../errors/StoryBodyTooLongError'
import { StoryBody } from './StoryBody'
import { storyBodyWithImage, storyBodyWithText } from '../../__test__/support/storyBodyTestHelpers'
import { StoryBodyBlockTypeEnum } from '@hatsuportal/common'

describe('StoryBody', () => {
  it('creates from valid story document body', () => {
    const serialized = storyBodyWithText('A test story body.')
    const body = new StoryBody(serialized)
    expect(body.value).toBe(serialized)
  })

  it('trims outer whitespace before validation', () => {
    const serialized = storyBodyWithText('A test story body.')
    const body = new StoryBody(`  ${serialized}  `)
    expect(body.value).toBe(serialized)
  })

  it('rejects non-document body', () => {
    expect(() => new StoryBody('plain text')).toThrow(StoryBodyInvalidFormatError)
  })

  it('rejects empty body', () => {
    expect(() => new StoryBody('')).toThrow(StoryBodyEmptyError)
    expect(() => new StoryBody('   ')).toThrow(StoryBodyEmptyError)
  })

  it('rejects over-limit body', () => {
    expect(() => new StoryBody('x'.repeat(InputLimits.storyBody + 1))).toThrow(StoryBodyTooLongError)
  })

  it('rejects document with no visible content', () => {
    const emptyParagraph = JSON.stringify({
      format: 'storyDocument',
      version: '1',
      blocks: [{ type: StoryBodyBlockTypeEnum.Paragraph, data: { text: '   ' } }],
    })
    expect(() => new StoryBody(emptyParagraph)).toThrow(StoryBodyEmptyError)
  })

  it('accepts body with only an inline image block', () => {
    const serialized = storyBodyWithImage('44444444-4444-4444-8444-444444444444')
    const body = new StoryBody(serialized)
    expect(body.value).toBe(serialized)
  })
})

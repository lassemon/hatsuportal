import { describe, expect, it } from 'vitest'
import { StoryBodyBlockTypeEnum } from './StoryBodyBlockTypeEnum'

describe('StoryBodyBlockTypeEnum', () => {
  it('uses persisted wire strings', () => {
    expect(StoryBodyBlockTypeEnum.Paragraph).toBe('paragraph')
    expect(StoryBodyBlockTypeEnum.Header).toBe('header')
    expect(StoryBodyBlockTypeEnum.Image).toBe('image')
    expect(StoryBodyBlockTypeEnum.Delimiter).toBe('delimiter')
    expect(StoryBodyBlockTypeEnum.Columns).toBe('columns')
  })
})

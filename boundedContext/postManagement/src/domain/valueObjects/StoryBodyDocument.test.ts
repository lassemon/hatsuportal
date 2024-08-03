import { StoryBodyBlockTypeEnum } from '@hatsuportal/common'
import { describe, expect, it } from 'vitest'
import { StoryBodyDocument } from './StoryBodyDocument'
import { storyBodyWithImage, storyBodyWithText } from '../../__test__/support/storyBodyTestHelpers'

describe('StoryBodyDocument', () => {
  it('parses valid story document v1', () => {
    const json = storyBodyWithText('Hello world')
    const document = StoryBodyDocument.parseOrNull(json)
    expect(document).not.toBeNull()
    expect(document?.hasVisibleContent).toBe(true)
  })

  it('rejects plain text and editorjs format', () => {
    expect(StoryBodyDocument.parseOrNull('plain')).toBeNull()
    expect(
      StoryBodyDocument.parseOrNull(
        JSON.stringify({ format: 'editorjs', version: '1', blocks: [] }),
      ),
    ).toBeNull()
  })

  it('rejects nested columns inside a column', () => {
    const json = JSON.stringify({
      format: 'storyDocument',
      version: '1',
      blocks: [
        {
          type: StoryBodyBlockTypeEnum.Columns,
          data: {
            columns: [
              {
                blocks: [
                  {
                    type: StoryBodyBlockTypeEnum.Columns,
                    data: { columns: [] },
                  },
                ],
              },
            ],
          },
        },
      ],
    })
    expect(StoryBodyDocument.parseOrNull(json)).toBeNull()
  })

  it('collects inline image ids from root and column blocks', () => {
    const imageId = '11111111-1111-4111-8111-111111111111'
    const json = JSON.stringify({
      format: 'storyDocument',
      version: '1',
      blocks: [
        {
          type: StoryBodyBlockTypeEnum.Columns,
          data: {
            columns: [
              {
                blocks: [
                  {
                    type: StoryBodyBlockTypeEnum.Image,
                    data: { file: { imageId } },
                  },
                ],
              },
            ],
          },
        },
      ],
    })
    const document = StoryBodyDocument.parseOrNull(json)
    expect(document?.inlineImageIds.map((id) => id.value)).toEqual([imageId])
  })

  it('treats whitespace-only paragraph as no visible content', () => {
    const json = storyBodyWithText('&nbsp;  ')
    const document = StoryBodyDocument.parseOrNull(json)
    expect(document?.hasVisibleContent).toBe(false)
  })

  it('treats image block as visible content', () => {
    const document = StoryBodyDocument.parseOrNull(
      storyBodyWithImage('22222222-2222-4222-8222-222222222222'),
    )
    expect(document?.hasVisibleContent).toBe(true)
  })
})

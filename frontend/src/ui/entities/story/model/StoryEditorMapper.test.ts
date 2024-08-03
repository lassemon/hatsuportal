import { StoryBodyBlockTypeEnum } from '@hatsuportal/common'
import type { OutputData } from '@editorjs/editorjs'
import { describe, expect, it } from 'vitest'
import { StoryEditorMapper } from './StoryEditorMapper'

describe('StoryEditorJsMapper', () => {
  const mapper = new StoryEditorMapper()

  it('serializes editor output to storyDocument v1', () => {
    const editorOutput: OutputData = {
      blocks: [
        {
          type: StoryBodyBlockTypeEnum.Paragraph,
          data: { text: 'Hello <b>world</b>' }
        }
      ]
    }
    const serialized = mapper.serializeEditorOutput(editorOutput)
    const parsed = mapper.parseSerializedBody(serialized)
    expect(parsed?.format).toBe('storyDocument')
    expect(parsed?.version).toBe('1')
    expect(parsed?.blocks[0]?.type).toBe(StoryBodyBlockTypeEnum.Paragraph)
  })

  it('round-trips columns through editor cols shape', () => {
    const editorOutput: OutputData = {
      blocks: [
        {
          type: StoryBodyBlockTypeEnum.Columns,
          data: {
            cols: [
              {
                blocks: [
                  {
                    type: StoryBodyBlockTypeEnum.Paragraph,
                    data: { text: 'Left' }
                  }
                ]
              },
              {
                blocks: [
                  {
                    type: StoryBodyBlockTypeEnum.Paragraph,
                    data: { text: 'Right' }
                  }
                ]
              }
            ]
          }
        }
      ]
    }
    const serialized = mapper.serializeEditorOutput(editorOutput)
    const roundTrip = mapper.editorOutputFromSerializedBody(serialized)
    const cols = roundTrip.blocks[0]?.data.cols
    expect(Array.isArray(cols)).toBe(true)
    expect(cols?.length).toBe(2)
  })

  it('adds inline image content url when loading for editor', () => {
    const imageId = '33333333-3333-4333-8333-333333333333'
    const imageContentUrl = (id: string) => `/api/v1/images/${id}/content`
    const body = JSON.stringify({
      format: 'storyDocument',
      version: '1',
      blocks: [
        {
          type: StoryBodyBlockTypeEnum.Image,
          data: { file: { imageId }, caption: '' }
        }
      ]
    })

    const editorOutput = mapper.editorOutputFromSerializedBody(body, imageContentUrl)
    const file = editorOutput.blocks[0]?.data.file

    expect(file?.url).toBe(imageContentUrl(imageId))
  })

  it('leaves inline image url empty when no imageContentUrl is provided', () => {
    const imageId = '33333333-3333-4333-8333-333333333333'
    const body = JSON.stringify({
      format: 'storyDocument',
      version: '1',
      blocks: [
        {
          type: StoryBodyBlockTypeEnum.Image,
          data: { file: { imageId }, caption: '' }
        }
      ]
    })

    const editorOutput = mapper.editorOutputFromSerializedBody(body)
    expect(editorOutput.blocks[0]?.data.file?.url).toBe('')
  })

  it('reports equivalent bodies after canonical serialization', () => {
    const first = mapper.serializeEditorOutput({
      blocks: [{ type: StoryBodyBlockTypeEnum.Paragraph, data: { text: 'Same' } }]
    })
    const second = mapper.serializeEditorOutput({
      blocks: [{ type: StoryBodyBlockTypeEnum.Paragraph, data: { text: 'Same' } }]
    })
    expect(mapper.storyBodiesAreEquivalent(first, second)).toBe(true)
  })
})

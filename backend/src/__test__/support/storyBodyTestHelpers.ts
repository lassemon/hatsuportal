import { StoryBodyBlockTypeEnum } from '@hatsuportal/common'

export const storyBodyWithText = (text: string): string =>
  JSON.stringify({
    format: 'storyDocument',
    version: '1',
    blocks: [{ type: StoryBodyBlockTypeEnum.Paragraph, data: { text } }],
  })

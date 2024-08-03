import { StoryBodyBlockTypeEnum } from '@hatsuportal/common'

export const storyBodyWithText = (text: string): string =>
  JSON.stringify({
    format: 'storyDocument',
    version: '1',
    blocks: [{ type: StoryBodyBlockTypeEnum.Paragraph, data: { text } }]
  })

export const storyBodyWithImage = (imageId: string, caption = ''): string =>
  JSON.stringify({
    format: 'storyDocument',
    version: '1',
    blocks: [
      {
        type: StoryBodyBlockTypeEnum.Paragraph,
        data: { text: 'Story with inline image' }
      },
      {
        type: StoryBodyBlockTypeEnum.Image,
        data: { file: { imageId }, caption }
      }
    ]
  })

export const storyBodyWithTwoInlineImages = (firstImageId: string, secondImageId: string): string =>
  JSON.stringify({
    format: 'storyDocument',
    version: '1',
    blocks: [
      { type: StoryBodyBlockTypeEnum.Paragraph, data: { text: 'Two inline images' } },
      {
        type: StoryBodyBlockTypeEnum.Image,
        data: { file: { imageId: firstImageId }, caption: '' }
      },
      {
        type: StoryBodyBlockTypeEnum.Image,
        data: { file: { imageId: secondImageId }, caption: '' }
      }
    ]
  })

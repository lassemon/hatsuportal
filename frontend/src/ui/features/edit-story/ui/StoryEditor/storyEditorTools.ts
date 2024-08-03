import EditorJS, { type ToolConstructable, type ToolSettings } from '@editorjs/editorjs'
import Paragraph from '@editorjs/paragraph'
import Header from '@editorjs/header'
import Delimiter from '@editorjs/delimiter'
import ImageTool from '@editorjs/image'
import EditorJsColumns from '@calumk/editorjs-columns'
import { StoryBodyBlockTypeEnum } from '@hatsuportal/common'

export type UploadInlineImage = (file: File) => Promise<{ imageId: string; url: string }>

const editorJsImageUploadSuccess = 1

const storyEditorInlineImageTool = (uploadInlineImage: UploadInlineImage | null) => ({
  class: ImageTool,
  config: {
    uploader: {
      uploadByFile: async (file: File) => {
        if (uploadInlineImage === null) {
          throw new Error('Inline images cannot be uploaded before the story has been loaded.')
        }
        const uploadedImage = await uploadInlineImage(file)
        return {
          success: editorJsImageUploadSuccess,
          file: { url: uploadedImage.url, imageId: uploadedImage.imageId }
        }
      }
    }
  }
})

export const storyEditorTools = (uploadInlineImage: UploadInlineImage | null): Record<string, ToolConstructable | ToolSettings> => {
  const inlineImageTools: Record<string, ToolConstructable | ToolSettings> = {
    [StoryBodyBlockTypeEnum.Image]: storyEditorInlineImageTool(uploadInlineImage)
  }
  const toolsAllowedInsideColumns: Record<string, ToolConstructable | ToolSettings> = {
    [StoryBodyBlockTypeEnum.Paragraph]: Paragraph,
    [StoryBodyBlockTypeEnum.Header]: Header,
    ...inlineImageTools
  }
  return {
    [StoryBodyBlockTypeEnum.Paragraph]: Paragraph,
    [StoryBodyBlockTypeEnum.Header]: Header,
    [StoryBodyBlockTypeEnum.Delimiter]: Delimiter,
    ...inlineImageTools,
    [StoryBodyBlockTypeEnum.Columns]: {
      class: EditorJsColumns,
      config: {
        EditorJsLibrary: EditorJS,
        tools: toolsAllowedInsideColumns
      }
    }
  }
}

import type { OutputBlockData, OutputData } from '@editorjs/editorjs'
import type { StoryBodyBlock, StoryBodyRootBlock, StoryDocument } from '@hatsuportal/contracts'
import { isRecord, StoryBodyBlockTypeEnum, visibleTextFromInlineHtml } from '@hatsuportal/common'

const storyDocumentV1Envelope = {
  format: 'storyDocument',
  version: '1'
} as const

export interface IStoryEditorMapper {
  serializeEditorOutput(editorOutput: OutputData): string
  parseSerializedBody(body: string): StoryDocument | null
  editorOutputFromSerializedBody(body: string, imageContentUrl: (imageId: string) => string): OutputData
  storyBodyHasVisibleContent(body: string): boolean
  storyBodiesAreEquivalent(first: string, second: string): boolean
}

export class StoryEditorMapper implements IStoryEditorMapper {
  serializeEditorOutput(editorOutput: OutputData): string {
    const document: StoryDocument = {
      ...storyDocumentV1Envelope,
      blocks: this.toStoryDocumentRootBlocks(editorOutput.blocks)
    }
    return JSON.stringify(document)
  }

  parseSerializedBody(body: string): StoryDocument | null {
    try {
      const document: StoryDocument = JSON.parse(body)
      if (!this.isStoryDocumentV1(document)) {
        return null
      }
      return document
    } catch {
      return null
    }
  }

  editorOutputFromSerializedBody(body: string, imageContentUrl: (imageId: string) => string = () => ''): OutputData {
    const parsed = this.parseSerializedBody(body)
    const blocks = parsed ? parsed.blocks : []
    return {
      blocks: blocks.map((block) => {
        return this.toEditorRootBlock(block, imageContentUrl)
      })
    }
  }

  storyBodyHasVisibleContent(body: string): boolean {
    const parsed = this.parseSerializedBody(body)
    const blocks = parsed ? parsed.blocks : []
    return blocks.some((block) => {
      return this.rootBlockHasVisibleContent(block)
    })
  }

  storyBodiesAreEquivalent(first: string, second: string): boolean {
    const firstCanonical = this.serializeEditorOutput(this.editorOutputFromSerializedBody(first))
    const secondCanonical = this.serializeEditorOutput(this.editorOutputFromSerializedBody(second))
    return firstCanonical === secondCanonical
  }

  private isStoryDocumentV1(document: StoryDocument): boolean {
    return (
      document.format === storyDocumentV1Envelope.format &&
      document.version === storyDocumentV1Envelope.version &&
      Array.isArray(document.blocks)
    )
  }

  private toStoryDocumentRootBlocks(blocks: OutputBlockData[]): StoryBodyRootBlock[] {
    return blocks
      .map((block) => {
        return this.toStoryDocumentRootBlock(block)
      })
      .filter((block): block is StoryBodyRootBlock => {
        return block !== null
      })
  }

  private toStoryDocumentRootBlock(block: OutputBlockData): StoryBodyRootBlock | null {
    if (block.type === StoryBodyBlockTypeEnum.Columns) {
      return {
        type: StoryBodyBlockTypeEnum.Columns,
        data: {
          columns: this.editorColumnOutputsFromData(block.data).map((column) => {
            return {
              blocks: this.toStoryBodyBlocks(column.blocks)
            }
          })
        }
      }
    }
    return this.toStoryBodyBlock(block)
  }

  private toStoryBodyBlocks(blocks: OutputBlockData[]): StoryBodyBlock[] {
    return blocks
      .map((block) => {
        return this.toStoryBodyBlock(block)
      })
      .filter((block): block is StoryBodyBlock => {
        return block !== null
      })
  }

  private toStoryBodyBlock(block: OutputBlockData): StoryBodyBlock | null {
    switch (block.type) {
      case StoryBodyBlockTypeEnum.Paragraph: {
        return {
          type: StoryBodyBlockTypeEnum.Paragraph,
          data: { text: this.paragraphHtmlFromEditorData(block.data) }
        }
      }
      case StoryBodyBlockTypeEnum.Header: {
        return {
          type: StoryBodyBlockTypeEnum.Header,
          data: {
            text: this.paragraphHtmlFromEditorData(block.data),
            level: Number(block.data.level)
          }
        }
      }
      case StoryBodyBlockTypeEnum.Delimiter: {
        return { type: StoryBodyBlockTypeEnum.Delimiter, data: {} }
      }
      case StoryBodyBlockTypeEnum.Image: {
        const imageId = this.inlineImageIdFromEditorData(block.data)
        if (!imageId) {
          return null
        }
        return {
          type: StoryBodyBlockTypeEnum.Image,
          data: {
            file: { imageId },
            caption: this.imageCaptionFromEditorData(block.data)
          }
        }
      }
      default: {
        return null
      }
    }
  }

  private toEditorRootBlock(block: StoryBodyRootBlock, imageContentUrl: (imageId: string) => string): OutputBlockData {
    if (block.type === StoryBodyBlockTypeEnum.Columns) {
      return {
        type: StoryBodyBlockTypeEnum.Columns,
        data: {
          cols: block.data.columns.map((column) => {
            return {
              blocks: column.blocks.map((cellBlock) => {
                return this.toEditorBodyBlock(cellBlock, imageContentUrl)
              })
            }
          })
        }
      }
    }
    return this.toEditorBodyBlock(block, imageContentUrl)
  }

  private toEditorBodyBlock(block: StoryBodyBlock, imageContentUrl: (imageId: string) => string): OutputBlockData {
    if (block.type === StoryBodyBlockTypeEnum.Image) {
      return {
        type: StoryBodyBlockTypeEnum.Image,
        data: {
          file: {
            imageId: block.data.file.imageId,
            url: imageContentUrl(block.data.file.imageId)
          },
          caption: block.data.caption ?? ''
        }
      }
    }
    return { type: block.type, data: block.data }
  }

  private rootBlockHasVisibleContent(block: StoryBodyRootBlock): boolean {
    if (block.type === StoryBodyBlockTypeEnum.Columns) {
      return block.data.columns.some((column) => {
        return column.blocks.some((cellBlock) => {
          return this.contentBlockHasVisibleContent(cellBlock)
        })
      })
    }
    return this.contentBlockHasVisibleContent(block)
  }

  private contentBlockHasVisibleContent(block: StoryBodyBlock): boolean {
    switch (block.type) {
      case StoryBodyBlockTypeEnum.Paragraph:
      case StoryBodyBlockTypeEnum.Header: {
        return visibleTextFromInlineHtml(block.data.text) !== ''
      }
      case StoryBodyBlockTypeEnum.Image: {
        return true
      }
      case StoryBodyBlockTypeEnum.Delimiter: {
        return false
      }
      default: {
        return false
      }
    }
  }

  private inlineImageIdFromEditorData(data: Record<string, unknown>): string | null {
    if (isRecord(data.file) && typeof data.file.imageId === 'string') {
      return data.file.imageId
    }
    return null
  }

  private paragraphHtmlFromEditorData(data: Record<string, unknown>): string {
    if (typeof data.text === 'string') {
      return data.text
    }
    return ''
  }

  private imageCaptionFromEditorData(data: Record<string, unknown>): string {
    if (typeof data.caption === 'string') {
      return data.caption
    }
    return ''
  }

  private editorColumnOutputsFromData(data: Record<string, unknown>): OutputData[] {
    if (Array.isArray(data.cols)) {
      return data.cols
    }
    return []
  }
}

import {
  isEnumValue,
  isRecord,
  StoryBodyBlockTypeEnum,
  visibleTextFromInlineHtml,
} from '@hatsuportal/common'
import { InlineImageId } from './InlineImageId'

/** Parsed JSON block shape (loose); strict contracts are wire root vs column block types. */
interface StoryBodyBlock {
  type: string
  data: Record<string, unknown>
}

export class StoryBodyDocument {
  private static readonly format = 'storyDocument'
  private static readonly version = '1'
  private static readonly headingLevels: readonly unknown[] = [1, 2, 3, 4, 5, 6]

  private constructor(private readonly blocks: StoryBodyBlock[]) {}

  static parseOrNull(json: string): StoryBodyDocument | null {
    const parsed = StoryBodyDocument.parseJsonOrNull(json)
    if (!StoryBodyDocument.isStoryDocumentV1(parsed)) {
      return null
    }
    if (!parsed.blocks.every(StoryBodyDocument.isSupportedStoryBlockShape)) {
      return null
    }
    return new StoryBodyDocument(parsed.blocks)
  }

  get hasVisibleContent(): boolean {
    return StoryBodyDocument.flattenBlocks(this.blocks).some(
      StoryBodyDocument.blockHasVisibleContent,
    )
  }

  get inlineImageIds(): InlineImageId[] {
    return StoryBodyDocument.flattenBlocks(this.blocks).flatMap((block) => {
      const imageId = StoryBodyDocument.inlineImageIdInBlock(block)
      return imageId ? [new InlineImageId(imageId)] : []
    })
  }

  private static parseJsonOrNull(json: string): unknown {
    try {
      return JSON.parse(json)
    } catch {
      return null
    }
  }

  private static isStoryDocumentV1(
    value: unknown,
  ): value is { blocks: StoryBodyBlock[] } {
    return (
      isRecord(value) &&
      value.format === StoryBodyDocument.format &&
      value.version === StoryBodyDocument.version &&
      StoryBodyDocument.isBlockList(value.blocks)
    )
  }

  private static isBlockList(value: unknown): value is StoryBodyBlock[] {
    return (
      Array.isArray(value) &&
      value.every(
        (block) =>
          isRecord(block) &&
          typeof block.type === 'string' &&
          isRecord(block.data),
      )
    )
  }

  private static isSupportedStoryBlockShape(block: StoryBodyBlock): boolean {
    if (!isEnumValue(block.type, StoryBodyBlockTypeEnum)) {
      return false
    }
    switch (block.type) {
      case StoryBodyBlockTypeEnum.Paragraph:
        return typeof block.data.text === 'string'
      case StoryBodyBlockTypeEnum.Header:
        return (
          typeof block.data.text === 'string' &&
          StoryBodyDocument.headingLevels.includes(block.data.level)
        )
      case StoryBodyBlockTypeEnum.Image:
        return (
          isRecord(block.data.file) &&
          typeof block.data.file.imageId === 'string'
        )
      case StoryBodyBlockTypeEnum.Delimiter:
        return true
      case StoryBodyBlockTypeEnum.Columns:
        return (
          Array.isArray(block.data.columns) &&
          block.data.columns.every(StoryBodyDocument.isValidColumn)
        )
      default:
        return false
    }
  }

  private static canBePlacedInsideColumn(block: StoryBodyBlock): boolean {
    return (
      block.type !== StoryBodyBlockTypeEnum.Columns &&
      StoryBodyDocument.isSupportedStoryBlockShape(block)
    )
  }

  private static isValidColumn(column: unknown): boolean {
    return (
      isRecord(column) &&
      StoryBodyDocument.isBlockList(column.blocks) &&
      column.blocks.every(StoryBodyDocument.canBePlacedInsideColumn)
    )
  }

  private static blocksInColumns(block: StoryBodyBlock): StoryBodyBlock[] {
    return block.type === StoryBodyBlockTypeEnum.Columns &&
      Array.isArray(block.data.columns)
      ? block.data.columns.flatMap((column) =>
          isRecord(column) && StoryBodyDocument.isBlockList(column.blocks)
            ? column.blocks
            : [],
        )
      : []
  }

  private static flattenBlocks(blocks: StoryBodyBlock[]): StoryBodyBlock[] {
    return blocks.flatMap((block) => [
      block,
      ...StoryBodyDocument.blocksInColumns(block),
    ])
  }

  private static visibleTextInBlock(block: StoryBodyBlock): string {
    return typeof block.data.text === 'string'
      ? visibleTextFromInlineHtml(block.data.text)
      : ''
  }

  private static inlineImageIdInBlock(block: StoryBodyBlock): string | null {
    return block.type === StoryBodyBlockTypeEnum.Image &&
      isRecord(block.data.file) &&
      typeof block.data.file.imageId === 'string'
      ? block.data.file.imageId
      : null
  }

  private static blockHasVisibleContent(block: StoryBodyBlock): boolean {
    return (
      StoryBodyDocument.visibleTextInBlock(block) !== '' ||
      StoryBodyDocument.inlineImageIdInBlock(block) !== null
    )
  }
}

import { StoryBodyBlockTypeEnum } from '@hatsuportal/common'

/** Content blocks — root leaves and inside column cells (v1 — no nested columns). */
export type StoryBodyBlock =
  | { type: StoryBodyBlockTypeEnum.Paragraph; data: { text: string } }
  | { type: StoryBodyBlockTypeEnum.Header; data: { text: string; level: number } }
  | { type: StoryBodyBlockTypeEnum.Image; data: { file: { imageId: string }; caption?: string } }
  | { type: StoryBodyBlockTypeEnum.Delimiter; data: Record<string, never> }

export interface StoryBodyColumn {
  blocks: StoryBodyBlock[]
}

/** Columns layout block — allowed at document root only (v1). */
export type StoryBodyColumnBlock = {
  type: StoryBodyBlockTypeEnum.Columns
  data: { columns: StoryBodyColumn[] }
}

/** Top-level document blocks. */
export type StoryBodyRootBlock = StoryBodyBlock | StoryBodyColumnBlock

export interface StoryDocument {
  format: 'storyDocument'
  version: '1'
  blocks: StoryBodyRootBlock[]
}

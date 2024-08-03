import { StoryBodyBlockTypeEnum } from "@hatsuportal/common"

import type { StoryFormTagOption } from "ui/features/edit-story/lib/mapStoryTagsToRequest"

/** Product copy when inline-upload stub create has no title yet (satisfies PostTitle). */
export const INLINE_UPLOAD_STUB_TITLE = "Untitled"

/**
 * Placeholder body for stub POST create only — must pass StoryBody visible-content rules (no image blocks).
 */
export const INLINE_UPLOAD_STUB_BODY = JSON.stringify({
  format: "storyDocument",
  version: "1",
  blocks: [{ type: StoryBodyBlockTypeEnum.Paragraph, data: { text: "-" } }],
})

export type InlineUploadStubSnapshot = {
  title: string
  tags: StoryFormTagOption[]
}
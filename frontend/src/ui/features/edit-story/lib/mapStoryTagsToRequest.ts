import type { UpdateStoryRequest } from "@hatsuportal/contracts"

import type { AutocompleteOption } from "ui/shared/ui/Autocomplete/AutocompleteOption"

export type StoryFormTagOption = AutocompleteOption & {
  slug: string
}

export function mapStoryTagsToRequest(
  tags: StoryFormTagOption[],
): UpdateStoryRequest["tags"] {
  return tags.map((tag) => {
    const isNewTag = tag.id === tag.slug
    return isNewTag ? { name: tag.label } : { id: tag.id }
  })
}
export type NewStorySaveRoute =
  | { kind: "createFullStory" }
  | { kind: "updateExistingStory"; storyId: string }
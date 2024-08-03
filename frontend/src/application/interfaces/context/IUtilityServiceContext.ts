import { IImageProcessingService } from 'application/interfaces'
import { IStoryEditorMapper } from 'ui/entities/story/model/StoryEditorMapper'

export interface IUtilityServiceContext {
  imageProcessingService: IImageProcessingService
  storyEditorMapper: IStoryEditorMapper
}

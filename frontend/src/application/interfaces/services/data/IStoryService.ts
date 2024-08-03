import {
  CreateStoryRequest,
  FetchOptions,
  SearchStoriesRequest,
  UpdateStoryRequest,
  UploadStoryInlineImageRequest,
  UploadStoryInlineImageResponse,
} from '@hatsuportal/contracts'
import { Maybe } from '@hatsuportal/common'
import { StoryViewModel } from 'ui/entities/story/model/StoryViewModel'

export interface StoryListResponse {
  stories: StoryViewModel[]
  totalCount: number
}

export interface IStoryService {
  findAll(options?: FetchOptions): Promise<StoryListResponse>
  search(query: SearchStoriesRequest, options?: FetchOptions): Promise<StoryListResponse>
  myStories(options?: FetchOptions): Promise<StoryListResponse>
  findById(storyId?: string, options?: FetchOptions): Promise<Maybe<StoryViewModel>>
  fetchStoryFromBackend(
    storyId: string,
    options?: FetchOptions,
  ): Promise<StoryViewModel | null>
  create(story: CreateStoryRequest, options?: FetchOptions): Promise<StoryViewModel>
  update(storyId: string, story: UpdateStoryRequest, options?: FetchOptions): Promise<StoryViewModel>
  delete(storyId: string, options?: FetchOptions): Promise<void>
  storeToLocalStorage(story: StoryViewModel): Promise<StoryViewModel>
  uploadInlineImage(
    storyId: string,
    image: UploadStoryInlineImageRequest,
    options?: FetchOptions,
  ): Promise<UploadStoryInlineImageResponse>
}

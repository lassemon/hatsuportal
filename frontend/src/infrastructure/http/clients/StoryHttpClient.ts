import isEmpty from 'lodash/isEmpty'
import {
  CreateStoryRequest,
  FetchOptions,
  MyStoriesResponse,
  SearchStoriesRequest,
  SearchStoriesResponse,
  UpdateStoryRequest,
  UploadStoryInlineImageRequest,
  UploadStoryInlineImageResponse,
  StoryWithRelationsResponse
} from '@hatsuportal/contracts'
import { IHttpClient, IStoryHttpClient } from 'application/interfaces'
import { jsonToQueryString } from './HttpClient'
import { StoryViewModel } from 'ui/entities/story/model/StoryViewModel'
import { Maybe } from '@hatsuportal/common'

export interface StoryListResponse {
  stories: StoryViewModel[]
  totalCount: number
}

export class StoryHttpClient implements IStoryHttpClient {
  private readonly baseUrl = '/stories'
  constructor(private readonly httpClient: IHttpClient) {}

  public async create(createRequest: CreateStoryRequest, options?: FetchOptions): Promise<StoryWithRelationsResponse> {
    return await this.httpClient.postJson<StoryWithRelationsResponse, CreateStoryRequest>({
      ...options,
      endpoint: `${this.baseUrl}`,
      payload: createRequest
    })
  }

  public async update(storyId: string, updateRequest: UpdateStoryRequest, options?: FetchOptions): Promise<StoryWithRelationsResponse> {
    return await this.httpClient.patchJson<StoryWithRelationsResponse, UpdateStoryRequest>({
      ...options,
      endpoint: `${this.baseUrl}/${storyId}`,
      payload: updateRequest
    })
  }

  async delete(storyId: string, options?: FetchOptions): Promise<void> {
    return await this.httpClient.deleteJson<void>({
      ...options,
      endpoint: `${this.baseUrl}/${storyId}`
    })
  }

  public async findById(id: string, options?: FetchOptions): Promise<Maybe<StoryWithRelationsResponse>> {
    return await this.httpClient.getJson<StoryWithRelationsResponse>({ ...options, endpoint: `${this.baseUrl}/${id ? id : ''}` })
  }

  public async findAll(options: FetchOptions = {}): Promise<SearchStoriesResponse> {
    return await this.httpClient.getJson<SearchStoriesResponse>({ ...options, endpoint: `${this.baseUrl}` })
  }

  public async search(query: SearchStoriesRequest, options: FetchOptions = {}): Promise<SearchStoriesResponse> {
    const { search, visibility, storiesPerPage = 50, ...mandatoryParams } = query
    const cleanedUpQuery = {
      ...mandatoryParams,
      storiesPerPage,
      ...(!isEmpty(search) ? { search } : {}),
      ...(!isEmpty(visibility) ? { visibility } : {})
    }
    return await this.httpClient.getJson<SearchStoriesResponse, SearchStoriesRequest>({
      ...options,
      endpoint: jsonToQueryString(`${this.baseUrl}`, cleanedUpQuery)
    })
  }

  public async myStories(options: FetchOptions = {}): Promise<MyStoriesResponse> {
    return await this.httpClient.getJson<MyStoriesResponse>({ ...options, endpoint: `${this.baseUrl}/my` })
  }

  public async uploadInlineImage(
    storyId: string,
    request: UploadStoryInlineImageRequest,
    options: FetchOptions = {}
  ): Promise<UploadStoryInlineImageResponse> {
    return await this.httpClient.postJson<UploadStoryInlineImageResponse, UploadStoryInlineImageRequest>({
      ...options,
      endpoint: `${this.baseUrl}/${storyId}/inline-images`,
      payload: request
    })
  }
}

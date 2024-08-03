import { FetchOptions, ImageWithRelationsResponse } from '@hatsuportal/contracts'
import { IHttpClient, IImageHttpClient } from 'application/interfaces'
import { API_ROOT } from './HttpClient'

export class ImageHttpClient implements IImageHttpClient {
  private readonly baseUrl = '/images'
  constructor(private readonly httpClient: IHttpClient) {}

  public contentUrl(imageId: string): string {
    return `${API_ROOT}${this.baseUrl}/${imageId}/content`
  }

  async findById(imageId: string, options?: FetchOptions): Promise<ImageWithRelationsResponse> {
    return await this.httpClient.getJson<ImageWithRelationsResponse, undefined>({
      ...options,
      endpoint: `${this.baseUrl}/${imageId}`
    })
  }
}

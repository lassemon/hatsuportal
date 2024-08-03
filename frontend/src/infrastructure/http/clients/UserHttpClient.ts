import { CreateUserRequest, FetchOptions, HttpError, UpdateUserRequest, UserResponse } from '@hatsuportal/contracts'
import { IHttpClient, IUserHttpClient } from 'application/interfaces'

export class UserHttpClient implements IUserHttpClient {
  private readonly baseUrl = '/users'
  constructor(private readonly httpClient: IHttpClient) {}

  async findAll(options?: FetchOptions): Promise<UserResponse[]> {
    return await this.httpClient.getJson<UserResponse[]>({ ...options, endpoint: this.baseUrl })
  }

  async findCurrentUser(options?: FetchOptions): Promise<UserResponse> {
    return await this.httpClient.getJson<UserResponse>({ ...options, endpoint: `${this.baseUrl}/me` })
  }

  async findById(userId: string, options?: FetchOptions): Promise<UserResponse> {
    return await this.httpClient.getJson<UserResponse>({ ...options, endpoint: `${this.baseUrl}/${userId ? userId : ''}` })
  }

  async count(options?: FetchOptions): Promise<number> {
    throw new HttpError(501, 'NotImplemented')
  }

  async create(user: CreateUserRequest, options?: FetchOptions): Promise<UserResponse> {
    return await this.httpClient.postJson<UserResponse, CreateUserRequest>({
      ...options,
      endpoint: `${this.baseUrl}`,
      payload: user
    })
  }

  async update(userId: string, user: UpdateUserRequest, options?: FetchOptions): Promise<UserResponse> {
    return await this.httpClient.patchJson<UserResponse, UpdateUserRequest>({
      ...options,
      endpoint: `${this.baseUrl}/${userId}`,
      payload: user
    })
  }

  async deactivate(userId: string, options?: FetchOptions) {
    throw new HttpError(501, 'NotImplemented')
  }
}

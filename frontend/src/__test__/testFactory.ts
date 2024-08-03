import {
  CreateStoryRequest,
  CreateUserRequest,
  ImageResponse,
  ImageWithRelationsResponse,
  StoryWithRelationsResponse,
  SearchStoriesRequest,
  UpdateStoryRequest,
  UpdateUserRequest,
  StoryResponse
} from '@hatsuportal/contracts'
import { ImageStateEnum, StoryBodyBlockTypeEnum, unixtimeNow, UserRoleEnum, VisibilityEnum } from '@hatsuportal/common'
import { StoryEditorMapper } from 'ui/entities/story/model/StoryEditorMapper'

const storyEditorMapper = new StoryEditorMapper()

const createdAt = unixtimeNow() - 3000
const updatedAt = createdAt + 1500

const USER_ID = 'test1b19-user-4792-a2f0-f95ccab82d92'

export const loggedInUserId = (): string => {
  return 'test1b19-user-4792-a2f0-f95ccab82d92'
}

export const imageDTOMock = () => {
  return {
    ...{
      id: 'test1b19-enti-ty92-a2f0-f95cc2metadata',
      mimeType: 'image/png',
      size: 1537565,
      createdById: 'test1b19-81db-4792-a2f0-f95ccab82d92',
      createdByName: 'testUserName',
      base64: 'data:image/png;base64,iVBORw0KGgo',
      createdAt,
      updatedAt
    }
  }
}

export const imageResponse = (): ImageResponse => {
  return {
    ...{
      ...imageDTOMock()
    }
  }
}

export const imageWithRelationsResponse = (): ImageWithRelationsResponse => {
  return {
    ...{
      ...imageResponse(),
      createdByName: 'testUserName'
    }
  }
}

export const storyDTOMock = () => {
  return {
    id: 'test1b19-story-4792-a2f0-f95ccab82d92',
    visibility: VisibilityEnum.Public,
    createdById: USER_ID,
    createdAt,
    updatedAt,
    coverImageId: imageDTOMock().id,
    title: 'test story',
    body: storyEditorMapper.serializeEditorOutput({
      blocks: [{ type: StoryBodyBlockTypeEnum.Paragraph, data: { text: 'A test story.' } }]
    }),
    tagIds: []
  }
}

export const storyResponse = (): StoryResponse => {
  return {
    ...storyDTOMock(),
    isDraft: false
  }
}

export const storyWithRelationsResponse = (): StoryWithRelationsResponse => {
  return {
    ...(storyResponse() as StoryResponse),
    coverImage: imageWithRelationsResponse(),
    createdByName: 'testUserName',
    imageLoadState: ImageStateEnum.Available,
    imageLoadError: null,
    tags: [],
    commentConnection: {
      totalCount: 0,
      comments: [],
      nextCursor: null
    }
  }
}

export const searchStoriesRequest = (): SearchStoriesRequest => {
  return {
    storiesPerPage: 50,
    pageNumber: 0,
    onlyMyStories: false,
    order: 'asc',
    orderBy: 'visibility',
    search: 'search string',
    visibility: ['logged_in', 'private'],
    hasImage: false
  }
}

export const createStoryRequest = (): CreateStoryRequest => {
  return {
    ...{
      id: 'not ok id', // should not be able to give this
      visibility: VisibilityEnum.Public,
      title: storyDTOMock().title,
      body: storyDTOMock().body,
      image: imageDTOMock(),
      createdById: '123', // should not be able to give this
      createdByName: 'foobar', // should not be able to give this
      createdAt: unixtimeNow({ substract: { minutes: 1 } }), // should not be able to give this
      updatedAt: unixtimeNow({ add: { minutes: 1 } }), // should not be able to give this
      tags: []
    }
  }
}

export const updateStoryRequest = (): UpdateStoryRequest => {
  return {
    ...{
      id: storyDTOMock().id,
      visibility: VisibilityEnum.Private,
      image: imageDTOMock(),
      title: 'test story title changed',
      body: storyEditorMapper.serializeEditorOutput({
        blocks: [{ type: StoryBodyBlockTypeEnum.Paragraph, data: { text: 'A test story with a new body.' } }]
      }),
      createdById: '123', // should not be able to change this
      createdByName: 'foobar', // should not be able to change this
      createdAt: unixtimeNow({ substract: { minutes: 1 } }), // should not be able to change this
      updatedAt: unixtimeNow({ add: { minutes: 1 } }), // should not be able to change this
      tags: []
    }
  }
}

export const userDTOMock = () => {
  return {
    ...{
      id: 'test1b19-user-4792-a2f0-f95ccab82d92',
      name: 'username',
      email: 'email@test.com',
      roles: [UserRoleEnum.Admin],
      active: true,
      createdAt,
      updatedAt
    }
  }
}

export const createUserRequest = (): CreateUserRequest => {
  return {
    ...{
      id: 'not ok id', // should not be able to give this
      name: 'username',
      email: 'email@test.com',
      roles: [UserRoleEnum.Admin],
      password: 'password',
      active: false, // should not be able to give this
      createdAt: unixtimeNow({ substract: { minutes: 1 } }), // should not be able to give this
      updatedAt: unixtimeNow({ add: { minutes: 1 } }) // should not be able to give this
    }
  }
}

export const updateUserRequest = (): UpdateUserRequest => {
  return {
    ...{
      id: userDTOMock().id,
      email: 'updatedemail',
      oldPassword: 'password',
      newPassword: 'updatedPassword',
      name: 'updated name',
      password: 'some password', // should not be able to change this directly
      roles: [UserRoleEnum.Editor, UserRoleEnum.Moderator],
      active: false,
      createdAt: unixtimeNow({ substract: { minutes: 1 } }), // should not be able to change this,
      updatedAt: unixtimeNow({ add: { minutes: 1 } }) // should not be able to change this
    }
  }
}

import {
  ICreateStoryUseCase,
  IDeleteStoryUseCase,
  IFindStoryUseCase,
  IFindMyStoriesUseCase,
  ISearchPostsUseCase,
  ISearchStoriesUseCase,
  IUpdateStoryUseCase,
  IUploadStoryInlineImageUseCase,
  IFindAllTagsUseCase,
  IGetRepliesUseCase,
  IGetCommentsUseCase,
  IAddCommentUseCase,
  IEditCommentUseCase,
  ISoftDeleteCommentUseCase,
  IHardDeleteCommentUseCase,
  IUseCaseFactory as IPostUseCaseFactory
} from '@hatsuportal/post-management'

import {
  IFindImageUseCase,
  IGetImageContentUseCase,
  IUseCaseFactory as IMediaUseCaseFactory,
  ICreateStagedImageVersionUseCase,
  IPromoteImageVersionUseCase,
  IDeleteImageUseCase
} from '@hatsuportal/media-management'

import {
  ILoginUserUseCase,
  IRefreshTokenUseCase,
  IGetUserProfileUseCase,
  IGetUserPreferencesUseCase,
  IUpdateUserProfileUseCase,
  IUpdateUserPreferencesUseCase,
  IUseCaseFactory as IUserUseCaseFactory,
  IGetAllUsersUseCase,
  ICreateUserUseCase,
  IUpdateUserUseCase,
  IDeactivateUserUseCase,
  IFindUserUseCase,
  IThemeUseCaseFactory,
  ICreateThemeUseCase,
  IUpdateThemeUseCase,
  IDeleteThemeUseCase,
  IListThemesUseCase
} from '@hatsuportal/user-management'

export type IUseCaseFactory = IPostUseCaseFactory & IUserUseCaseFactory & IMediaUseCaseFactory & IThemeUseCaseFactory

/*
 * Importing cached versions of repositories here instead of dependency injection
 * because this is where the requestContext (i.e. use case) starts and is a logical place to decide
 * if we want to use cached repositories or not, the IoC container does not have to know about it.
 */
export class UseCaseFactory implements IPostUseCaseFactory, IUserUseCaseFactory, IMediaUseCaseFactory, IThemeUseCaseFactory {
  constructor(
    private readonly userUseCaseFactory: IUserUseCaseFactory,
    private readonly mediaUseCaseFactory: IMediaUseCaseFactory,
    private readonly postUseCaseFactory: IPostUseCaseFactory,
    private readonly themeUseCaseFactory: IThemeUseCaseFactory
  ) {}

  // auth
  createLoginUserUseCase(): ILoginUserUseCase {
    return this.userUseCaseFactory.createLoginUserUseCase()
  }

  createRefreshTokenUseCase(): IRefreshTokenUseCase {
    return this.userUseCaseFactory.createRefreshTokenUseCase()
  }

  // user
  createCreateUserUseCase(): ICreateUserUseCase {
    return this.userUseCaseFactory.createCreateUserUseCase()
  }

  createUpdateUserUseCase(): IUpdateUserUseCase {
    return this.userUseCaseFactory.createUpdateUserUseCase()
  }

  createDeactivateUserUseCase(): IDeactivateUserUseCase {
    return this.userUseCaseFactory.createDeactivateUserUseCase()
  }

  createFindUserUseCase(): IFindUserUseCase {
    return this.userUseCaseFactory.createFindUserUseCase()
  }

  createGetAllUsersUseCase(): IGetAllUsersUseCase {
    return this.userUseCaseFactory.createGetAllUsersUseCase()
  }

  // story
  createCreateStoryUseCase(): ICreateStoryUseCase {
    return this.postUseCaseFactory.createCreateStoryUseCase()
  }

  createUpdateStoryUseCase(): IUpdateStoryUseCase {
    return this.postUseCaseFactory.createUpdateStoryUseCase()
  }

  createUploadStoryInlineImageUseCase(): IUploadStoryInlineImageUseCase {
    return this.postUseCaseFactory.createUploadStoryInlineImageUseCase()
  }

  createDeleteStoryUseCase(): IDeleteStoryUseCase {
    return this.postUseCaseFactory.createDeleteStoryUseCase()
  }

  createSearchStoriesUseCase(): ISearchStoriesUseCase {
    return this.postUseCaseFactory.createSearchStoriesUseCase()
  }

  createSearchPostsUseCase(): ISearchPostsUseCase {
    return this.postUseCaseFactory.createSearchPostsUseCase()
  }

  createFindStoryUseCase(): IFindStoryUseCase {
    return this.postUseCaseFactory.createFindStoryUseCase()
  }

  createFindMyStoriesUseCase(): IFindMyStoriesUseCase {
    return this.postUseCaseFactory.createFindMyStoriesUseCase()
  }

  // comment
  createGetCommentsUseCase(): IGetCommentsUseCase {
    return this.postUseCaseFactory.createGetCommentsUseCase()
  }

  createGetRepliesUseCase(): IGetRepliesUseCase {
    return this.postUseCaseFactory.createGetRepliesUseCase()
  }

  createAddCommentUseCase(): IAddCommentUseCase {
    return this.postUseCaseFactory.createAddCommentUseCase()
  }

  createEditCommentUseCase(): IEditCommentUseCase {
    return this.postUseCaseFactory.createEditCommentUseCase()
  }

  createSoftDeleteCommentUseCase(): ISoftDeleteCommentUseCase {
    return this.postUseCaseFactory.createSoftDeleteCommentUseCase()
  }

  createHardDeleteCommentUseCase(): IHardDeleteCommentUseCase {
    return this.postUseCaseFactory.createHardDeleteCommentUseCase()
  }

  // tag
  createFindAllTagsUseCase(): IFindAllTagsUseCase {
    return this.postUseCaseFactory.createFindAllTagsUseCase()
  }

  // image
  createCreateStagedImageVersionUseCase(): ICreateStagedImageVersionUseCase {
    return this.mediaUseCaseFactory.createCreateStagedImageVersionUseCase()
  }

  createPromoteImageVersionUseCase(): IPromoteImageVersionUseCase {
    return this.mediaUseCaseFactory.createPromoteImageVersionUseCase()
  }

  createDeleteImageUseCase(): IDeleteImageUseCase {
    return this.mediaUseCaseFactory.createDeleteImageUseCase()
  }

  createFindImageUseCase(): IFindImageUseCase {
    return this.mediaUseCaseFactory.createFindImageUseCase()
  }

  createGetImageContentUseCase(): IGetImageContentUseCase {
    return this.mediaUseCaseFactory.createGetImageContentUseCase()
  }

  // profile
  createGetUserProfileUseCase(): IGetUserProfileUseCase {
    return this.userUseCaseFactory.createGetUserProfileUseCase()
  }

  createGetUserPreferencesUseCase(): IGetUserPreferencesUseCase {
    return this.userUseCaseFactory.createGetUserPreferencesUseCase()
  }

  createUpdateUserProfileUseCase(): IUpdateUserProfileUseCase {
    return this.userUseCaseFactory.createUpdateUserProfileUseCase()
  }

  createUpdateUserPreferencesUseCase(): IUpdateUserPreferencesUseCase {
    return this.userUseCaseFactory.createUpdateUserPreferencesUseCase()
  }

  // theme
  createListThemesUseCase(): IListThemesUseCase {
    return this.themeUseCaseFactory.createListThemesUseCase()
  }

  createCreateThemeUseCase(): ICreateThemeUseCase {
    return this.themeUseCaseFactory.createCreateThemeUseCase()
  }

  createUpdateThemeUseCase(): IUpdateThemeUseCase {
    return this.themeUseCaseFactory.createUpdateThemeUseCase()
  }

  createDeleteThemeUseCase(): IDeleteThemeUseCase {
    return this.themeUseCaseFactory.createDeleteThemeUseCase()
  }
}

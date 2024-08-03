import { ICreateStoryUseCase } from '../useCases/story/CreateStoryUseCase'
import { IDeleteStoryUseCase } from '../useCases/story/DeleteStoryUseCase'
import { IFindStoryUseCase } from '../useCases/story/FindStoryUseCase'
import { IFindMyStoriesUseCase } from '../useCases/story/FindMyStoriesUseCase'
import { ISearchStoriesUseCase } from '../useCases/story/SearchStoriesUseCase'
import { ISearchPostsUseCase } from '../useCases/post/SearchPostsUseCase'
import { IUpdateStoryUseCase } from '../useCases/story/UpdateStoryUseCase'
import { IUploadStoryInlineImageUseCase } from '../useCases/story/UploadStoryInlineImageUseCase'
import { IFindAllTagsUseCase } from '../useCases/tag/FindAllTagsUseCase'
import { IGetRepliesUseCase } from '../useCases/comment/GetRepliesUseCase'
import { IGetCommentsUseCase } from '../useCases/comment/GetCommentsUseCase'
import { IAddCommentUseCase } from '../useCases/comment/AddCommentUseCase'
import { IEditCommentUseCase } from '../useCases/comment/EditCommentUseCase'
import { ISoftDeleteCommentUseCase } from '../useCases/comment/SoftDeleteCommentUseCase'
import { IHardDeleteCommentUseCase } from '../useCases/comment/HardDeleteCommentUseCase'

export interface IUseCaseFactory {
  createCreateStoryUseCase(): ICreateStoryUseCase
  createDeleteStoryUseCase(): IDeleteStoryUseCase
  createFindStoryUseCase(): IFindStoryUseCase
  createFindMyStoriesUseCase(): IFindMyStoriesUseCase
  createSearchStoriesUseCase(): ISearchStoriesUseCase
  createSearchPostsUseCase(): ISearchPostsUseCase
  createUpdateStoryUseCase(): IUpdateStoryUseCase
  createUploadStoryInlineImageUseCase(): IUploadStoryInlineImageUseCase
  createFindAllTagsUseCase(): IFindAllTagsUseCase
  createGetCommentsUseCase(): IGetCommentsUseCase
  createGetRepliesUseCase(): IGetRepliesUseCase
  createAddCommentUseCase(): IAddCommentUseCase
  createEditCommentUseCase(): IEditCommentUseCase
  createSoftDeleteCommentUseCase(): ISoftDeleteCommentUseCase
  createHardDeleteCommentUseCase(): IHardDeleteCommentUseCase
}

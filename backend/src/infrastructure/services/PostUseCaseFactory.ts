import { ErrorHandlingUseCaseDecorator, IUnitOfWork } from '@hatsuportal/platform'
import {
  AddCommentUseCase,
  AddCommentUseCaseWithValidation,
  CommentLookupService,
  CreateStoryUseCase,
  CreateStoryUseCaseWithValidation,
  DeleteStoryUseCase,
  DeleteStoryUseCaseWithValidation,
  EditCommentUseCase,
  EditCommentUseCaseWithValidation,
  FindAllTagsUseCase,
  FindAllTagsUseCaseWithValidation,
  FindMyStoriesUseCase,
  FindMyStoriesUseCaseWithValidation,
  FindStoryUseCase,
  FindStoryUseCaseWithValidation,
  GetCommentsUseCase,
  GetCommentsUseCaseWithValidation,
  GetRepliesUseCase,
  GetRepliesUseCaseWithValidation,
  HardDeleteCommentUseCase,
  HardDeleteCommentUseCaseWithValidation,
  IAddCommentUseCase,
  ICommentAuthorizationService,
  ICommentLookupService,
  ICommentReadRepository,
  ICommentWriteRepository,
  ICreateStoryUseCase,
  IDeleteStoryUseCase,
  IEditCommentUseCase,
  IFindAllTagsUseCase,
  IFindMyStoriesUseCase,
  IFindStoryUseCase,
  IGetCommentsUseCase,
  IGetRepliesUseCase,
  IHardDeleteCommentUseCase,
  IMediaGateway,
  IPostReadRepository,
  IUseCaseFactory as IPostUseCaseFactory,
  IResolveStoryTagIdsService,
  ISearchPostsUseCase,
  ISearchStoriesUseCase,
  ISoftDeleteCommentUseCase,
  IPostApplicationMapper,
  IStoryApplicationMapper,
  IStoryAuthorizationService,
  IStoryListSearchService,
  IStoryLookupService,
  IStoryReadRepository,
  IStoryWriteRepository,
  IStoryCoverImageCleanupService,
  ITagApplicationMapper,
  ITagRepository,
  IUpdateStoryUseCase,
  IUploadStoryInlineImageUseCase,
  UploadStoryInlineImageUseCase,
  UploadStoryInlineImageUseCaseWithValidation,
  IUserGateway,
  SearchPostsUseCase,
  SearchPostsUseCaseWithValidation,
  SearchStoriesUseCase,
  SearchStoriesUseCaseWithValidation,
  SoftDeleteCommentUseCase,
  SoftDeleteCommentUseCaseWithValidation,
  UpdateStoryUseCase,
  UpdateStoryUseCaseWithValidation,
  IStoryInlineImageCleanupService
} from '@hatsuportal/post-management'

export class PostUseCaseFactory implements IPostUseCaseFactory {
  constructor(
    private readonly userGatewayForPostManagement: IUserGateway,
    private readonly mediaGatewayForPostManagement: IMediaGateway,
    private readonly storyAuthorizationService: IStoryAuthorizationService,
    private readonly commentAuthorizationService: ICommentAuthorizationService,
    private readonly postReadRepository: IPostReadRepository,
    private readonly storyReadRepository: IStoryReadRepository,
    private readonly storyWriteRepository: IStoryWriteRepository,
    private readonly storyApplicationMapper: IStoryApplicationMapper,
    private readonly postApplicationMapper: IPostApplicationMapper,
    private readonly storyLookupService: IStoryLookupService,
    private readonly storyListSearchService: IStoryListSearchService,
    private readonly unitOfWork: IUnitOfWork,
    private readonly commentReadRepository: ICommentReadRepository,
    private readonly commentWriteRepository: ICommentWriteRepository,
    private readonly commentLookupService: ICommentLookupService,
    private readonly tagRepository: ITagRepository,
    private readonly tagApplicationMapper: ITagApplicationMapper,
    private readonly resolveStoryTagIdsService: IResolveStoryTagIdsService,
    private readonly storyCoverImageCleanupService: IStoryCoverImageCleanupService,
    private readonly storyInlineImageCleanupService: IStoryInlineImageCleanupService
  ) {}

  // story
  createCreateStoryUseCase(): ICreateStoryUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new CreateStoryUseCaseWithValidation(
        new CreateStoryUseCase(
          this.userGatewayForPostManagement,
          this.mediaGatewayForPostManagement,
          this.storyWriteRepository,
          this.storyLookupService,
          this.resolveStoryTagIdsService,
          this.unitOfWork
        ),
        this.userGatewayForPostManagement,
        this.storyAuthorizationService
      )
    )
  }

  createUpdateStoryUseCase(): IUpdateStoryUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new UpdateStoryUseCaseWithValidation(
        new UpdateStoryUseCase(
          this.mediaGatewayForPostManagement,
          this.storyWriteRepository,
          this.storyLookupService,
          this.resolveStoryTagIdsService,
          this.storyCoverImageCleanupService,
          this.storyInlineImageCleanupService,
          this.unitOfWork
        ),
        this.userGatewayForPostManagement,
        this.storyReadRepository,
        this.storyAuthorizationService
      )
    )
  }

  createUploadStoryInlineImageUseCase(): IUploadStoryInlineImageUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new UploadStoryInlineImageUseCaseWithValidation(
        new UploadStoryInlineImageUseCase(this.mediaGatewayForPostManagement, this.unitOfWork),
        this.userGatewayForPostManagement,
        this.storyReadRepository,
        this.storyAuthorizationService
      )
    )
  }

  createDeleteStoryUseCase(): IDeleteStoryUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new DeleteStoryUseCaseWithValidation(
        new DeleteStoryUseCase(
          this.storyWriteRepository,
          this.storyReadRepository,
          this.storyApplicationMapper,
          this.storyCoverImageCleanupService,
          this.storyInlineImageCleanupService,
          this.unitOfWork
        ),
        this.userGatewayForPostManagement,
        this.storyReadRepository,
        this.storyAuthorizationService
      )
    )
  }

  createSearchStoriesUseCase(): ISearchStoriesUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new SearchStoriesUseCaseWithValidation(
        new SearchStoriesUseCase(this.storyListSearchService),
        this.userGatewayForPostManagement,
        this.storyAuthorizationService
      )
    )
  }

  createSearchPostsUseCase(): ISearchPostsUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new SearchPostsUseCaseWithValidation(
        new SearchPostsUseCase(
          this.storyListSearchService,
          this.storyLookupService,
          this.postReadRepository,
          this.userGatewayForPostManagement,
          this.postApplicationMapper
        ),
        this.userGatewayForPostManagement,
        this.postApplicationMapper,
        this.storyAuthorizationService
      )
    )
  }

  createFindStoryUseCase(): IFindStoryUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new FindStoryUseCaseWithValidation(
        new FindStoryUseCase(this.storyLookupService),
        this.userGatewayForPostManagement,
        this.storyReadRepository,
        this.storyAuthorizationService
      )
    )
  }

  createFindMyStoriesUseCase(): IFindMyStoriesUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new FindMyStoriesUseCaseWithValidation(new FindMyStoriesUseCase(this.storyLookupService), this.userGatewayForPostManagement)
    )
  }

  // comment
  createGetCommentsUseCase(): IGetCommentsUseCase {
    const commentLookupService = new CommentLookupService(this.commentReadRepository, this.userGatewayForPostManagement)
    return new ErrorHandlingUseCaseDecorator(new GetCommentsUseCaseWithValidation(new GetCommentsUseCase(commentLookupService)))
  }

  createGetRepliesUseCase(): IGetRepliesUseCase {
    const commentLookupService = new CommentLookupService(this.commentReadRepository, this.userGatewayForPostManagement)
    return new ErrorHandlingUseCaseDecorator(new GetRepliesUseCaseWithValidation(new GetRepliesUseCase(commentLookupService)))
  }

  createAddCommentUseCase(): IAddCommentUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new AddCommentUseCaseWithValidation(
        new AddCommentUseCase(this.commentWriteRepository, this.commentLookupService, this.unitOfWork),
        this.userGatewayForPostManagement,
        this.commentAuthorizationService,
        this.postReadRepository,
        this.commentReadRepository
      )
    )
  }

  createEditCommentUseCase(): IEditCommentUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new EditCommentUseCaseWithValidation(
        new EditCommentUseCase(this.commentWriteRepository, this.commentLookupService, this.unitOfWork),
        this.userGatewayForPostManagement,
        this.commentReadRepository,
        this.commentAuthorizationService
      )
    )
  }

  createSoftDeleteCommentUseCase(): ISoftDeleteCommentUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new SoftDeleteCommentUseCaseWithValidation(
        new SoftDeleteCommentUseCase(this.commentWriteRepository, this.commentLookupService, this.unitOfWork),
        this.userGatewayForPostManagement,
        this.commentReadRepository,
        this.commentAuthorizationService
      )
    )
  }

  createHardDeleteCommentUseCase(): IHardDeleteCommentUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new HardDeleteCommentUseCaseWithValidation(
        new HardDeleteCommentUseCase(this.commentWriteRepository, this.commentLookupService, this.unitOfWork),
        this.userGatewayForPostManagement,
        this.commentReadRepository,
        this.commentAuthorizationService
      )
    )
  }

  // tag
  createFindAllTagsUseCase(): IFindAllTagsUseCase {
    return new ErrorHandlingUseCaseDecorator(
      new FindAllTagsUseCaseWithValidation(new FindAllTagsUseCase(this.tagRepository, this.tagApplicationMapper))
    )
  }
}

import { SortableKeyEnum, OrderEnum, VisibilityEnum, isEnumValue, ImageRoleEnum } from '@hatsuportal/common'
import { RepositoryBase, IDataAccessProvider, IRepositoryHelpers, ITransactionContext, IQueryBuilder } from '@hatsuportal/platform'
import { PostId, PostCreatorId } from '../../domain'
import { IStoryReadRepository, StoryReadModelDTO, StorySearchCriteriaDTO } from '../../application'
import { IStoryInfrastructureMapper } from '../mappers/StoryInfrastructureMapper'
import { StoryReadDatabaseSchema } from '../schemas/StoryReadDatabaseSchema'
import { PostImageLinkDatabaseSchema } from '../schemas/PostImageLinkDatabaseSchema'

export class StoryReadRepository extends RepositoryBase implements IStoryReadRepository {
  private readonly imageLinkTable = 'post_image_links'

  constructor(
    dataAccessProvider: IDataAccessProvider,
    helpers: IRepositoryHelpers,
    transactionContext: ITransactionContext,
    private readonly storyMapper: IStoryInfrastructureMapper
  ) {
    super(dataAccessProvider, helpers, transactionContext, 'story_enriched_read_view')
  }

  async findAll(orderBy: SortableKeyEnum, order: OrderEnum): Promise<StoryReadModelDTO[]> {
    const stories = await this.table<StoryReadDatabaseSchema>().select(`*`).modify(withoutDrafts()).modify(withOrderBy(orderBy, order))
    return stories.map(this.storyMapper.toDTO)
  }

  async findAllPublic(orderBy: SortableKeyEnum, order: OrderEnum): Promise<StoryReadModelDTO[]> {
    const stories = await this.table<StoryReadDatabaseSchema>()
      .select(`*`)
      .modify(withoutDrafts())
      .whereIn('visibility', [VisibilityEnum.Public])
      .modify(withOrderBy(orderBy, order))

    return stories.map(this.storyMapper.toDTO)
  }

  async findLatest(limit: number, loggedIn: boolean): Promise<StoryReadModelDTO[]> {
    const stories = await this.table<StoryReadDatabaseSchema>()
      .select(`*`)
      .modify(withoutDrafts())
      .whereIn('visibility', [...(loggedIn ? [VisibilityEnum.LoggedIn] : []), VisibilityEnum.Public])
      .modify(withOrderBy(SortableKeyEnum.CREATED_AT, OrderEnum.Descending))
      .limit(limit || 5)

    return stories.map(this.storyMapper.toDTO)
  }

  async count(query: StorySearchCriteriaDTO): Promise<number> {
    const result = await this.table<StoryReadDatabaseSchema>()
      .modify(withoutDrafts())
      .modify(withAccess(query.loggedInCreatorId, query.visibility, query.onlyMyStories))
      .modify(withHasImage(query.hasImage))
      .modify(withWordSearch(query.search))
      .count('id as count')
      .first()
    return result ? result.count : 0
  }

  async search(query: StorySearchCriteriaDTO): Promise<StoryReadModelDTO[]> {
    const stories = await this.table<StoryReadDatabaseSchema>()
      .select(`*`)
      .modify(withoutDrafts())
      .modify(withAccess(query.loggedInCreatorId, query.visibility, query.onlyMyStories))
      .modify(withHasImage(query.hasImage))
      .modify(withWordSearch(query.search))
      .modify(withOrderBy(query.orderBy, query.order))

    return stories.map(this.storyMapper.toDTO)
  }

  async findByImageId(imageId: PostId): Promise<StoryReadModelDTO[]> {
    const database = await this.database()
    const links = await database
      .table<Pick<PostImageLinkDatabaseSchema, 'postId'>>(this.imageLinkTable)
      .select('postId')
      .where({ imageId: imageId.value, role: ImageRoleEnum.Cover })

    if (links.length === 0) {
      return []
    }

    return this.findByIds(links.map((link) => new PostId(link.postId)))
  }

  async findAllReferencedCoverImageIds(): Promise<string[]> {
    const database = await this.database()
    const rows = await database.table<Pick<PostImageLinkDatabaseSchema, 'imageId'>>(this.imageLinkTable).distinct().select('imageId')
    return rows.map((row) => row.imageId)
  }

  async findAllVisibleForLoggedInCreator(
    creatorId: PostCreatorId,
    orderBy: SortableKeyEnum,
    order: OrderEnum
  ): Promise<StoryReadModelDTO[]> {
    const stories = await this.table<StoryReadDatabaseSchema>()
      .select(`*`)
      .modify(withoutDrafts())
      .andWhere((visibleQuery) => {
        visibleQuery.whereIn('visibility', [VisibilityEnum.Public, VisibilityEnum.LoggedIn]).orWhere('createdById', creatorId.value)
      })
      .modify(withOrderBy(orderBy, order))

    return stories.map(this.storyMapper.toDTO)
  }

  async findAllForCreator(creatorId: PostCreatorId): Promise<StoryReadModelDTO[]> {
    const stories = await this.table<StoryReadDatabaseSchema>()
      .select(`*`)
      .modify(withoutDrafts())
      .where('createdById', creatorId.value)
      .modify(withOrderBy(SortableKeyEnum.TITLE, OrderEnum.Ascending))

    return stories.map(this.storyMapper.toDTO)
  }

  async findStoriesOfCreatorByName(storyName: string, creatorId: PostCreatorId): Promise<StoryReadModelDTO[]> {
    const stories = await this.table<StoryReadDatabaseSchema>()
      .select(`*`)
      .modify(withoutDrafts())
      .where({ createdById: creatorId.value })
      .whereLike('name', `${storyName}%`)
      .modify(withOrderBy(SortableKeyEnum.TITLE, OrderEnum.Ascending))

    return stories.map(this.storyMapper.toDTO)
  }

  async countStoriesByCreator(creatorId: PostCreatorId): Promise<number> {
    const result = await this.table<StoryReadDatabaseSchema>()
      .modify(withoutDrafts())
      .count('id as count') // Count the number of story ids
      .where('createdById', creatorId.value) // Apply the condition
      .first() // Use .first() to get the first row of the result
    return result ? result.count : 0
  }

  async findById(storyId: PostId): Promise<StoryReadModelDTO | null> {
    const story = await this.table<StoryReadDatabaseSchema>().select(`*`).where('id', storyId.value).first()

    if (!story) {
      return null
    }

    return this.storyMapper.toDTO(story)
  }

  async findByIds(ids: PostId[]): Promise<StoryReadModelDTO[]> {
    if (ids.length === 0) {
      return []
    }
    const stories = await this.table<StoryReadDatabaseSchema>()
      .select('*')
      .whereIn(
        'id',
        ids.map((id) => id.value)
      )
    return stories.map(this.storyMapper.toDTO)
  }

  invalidateById(_storyId: PostId): void {
    // no-op: uncached read repository has nothing to invalidate
    // this is here only to consolidate the IStoryReadRepository interface
  }
}

/**
 * Drafts are still being composed by their creator: they are left out of every listing, search and count.
 * Only the id-based lookups (findById, findByIds, findByImageId) return drafts; access to them is enforced by authorization.
 */
const withoutDrafts = () => (queryBuilder: IQueryBuilder<StoryReadDatabaseSchema>) => {
  queryBuilder.where({ isDraft: false })
}

const withAccess =
  (creatorId?: PostCreatorId, visibility?: VisibilityEnum[], onlyMyStories: boolean = false) =>
  (queryBuilder: IQueryBuilder<StoryReadDatabaseSchema>) => {
    const visibilityFilterIsSet = visibility?.length && visibility?.length > 0
    // double equals (==) to cover for both null and undefined
    if (creatorId?.value == null) {
      queryBuilder.where({ visibility: 'public' }) // only public stories
    } else {
      if (onlyMyStories === true) {
        queryBuilder.where({ createdById: creatorId.value }) // only stories created by the user
        if (visibilityFilterIsSet) {
          queryBuilder.whereIn('visibility', visibility)
        }
      } else {
        if (visibilityFilterIsSet) {
          queryBuilder.whereIn('visibility', visibility).andWhere((queryBuilder: IQueryBuilder<StoryReadDatabaseSchema>) => {
            queryBuilder.where({ createdById: creatorId.value }).orWhereNot({ visibility: 'private' })
          })
        } else {
          // all users own stories and all other stories except private stories of other users
          queryBuilder.andWhere((_queryBuilder) => {
            _queryBuilder.where({ createdById: creatorId.value }).orWhereNot({ visibility: 'private' })
          })
        }
      }
    }
  }

const withOrderBy = (orderBy: SortableKeyEnum, order: OrderEnum) => (queryBuilder: IQueryBuilder<StoryReadDatabaseSchema>) => {
  if (orderBy) {
    const _orderBy = isEnumValue(orderBy, SortableKeyEnum) ? orderBy : SortableKeyEnum.TITLE
    const _order = order === OrderEnum.Ascending || order === OrderEnum.Descending ? order : OrderEnum.Descending
    switch (orderBy) {
      case SortableKeyEnum.CREATED_BY:
        queryBuilder.orderBy(`createdByName`, _order)
        break
      case SortableKeyEnum.TITLE:
      case SortableKeyEnum.VISIBILITY:
        queryBuilder.orderBy(`${_orderBy}`, _order)
        break
      default:
        queryBuilder.orderBy(`${_orderBy}`, _order)
        break
    }
  }
}

const withHasImage = (hasImage?: boolean | null) => (queryBuilder: IQueryBuilder<StoryReadDatabaseSchema>) => {
  if (hasImage === true || hasImage === false) {
    hasImage ? queryBuilder.whereNot('coverImageId', null) : queryBuilder.where('coverImageId', null)
  }
}

const withWordSearch = (wordSearch?: string) => (queryBuilder: IQueryBuilder<StoryReadDatabaseSchema>) => {
  if (wordSearch) {
    queryBuilder.andWhere(function (_queryBuilder) {
      _queryBuilder.whereILike('title', `%${wordSearch}%`)
      _queryBuilder.orWhere((orQuery) => {
        orQuery.andWhereRaw('story_body_searchable_text(body) ILIKE ?', [`%${wordSearch}%`])
      })
    })
  }
}

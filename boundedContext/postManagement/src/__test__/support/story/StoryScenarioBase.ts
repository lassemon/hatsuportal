import { expect, vi } from 'vitest'
import * as Fixture from '../../testFactory'
import { ImageRoleEnum, VisibilityEnum } from '@hatsuportal/common'

import { ScenarioBase } from '../ScenarioBase'
import {
  CoverImageAddedToStoryEvent,
  CoverImageId,
  CoverImageUpdatedToStoryEvent,
  IStoryWriteRepository,
  PostCreatorId,
  StoryCreatedEvent,
  StoryTitleUpdatedEvent,
  StoryVisibilityUpdatedEvent,
  StoryBodyUpdatedEvent,
  StoryTagsUpdatedEvent,
  StoryTagAddedEvent,
  StoryTagRemovedEvent,
  StoryDeletedEvent
} from '../../../domain'
import { EntityLoadError, EntityLoadResult } from '@hatsuportal/platform'
import {
  ImageAttachmentReadModelDTO,
  IStoryLookupService,
  IStoryReadRepository,
  StoryApplicationMapper,
  StoryReadModelDTO
} from '../../../application'
import { IMediaGateway } from '../../../application/acl/mediaManagement/IMediaGateway'

/** Convenience map for domain-event assertions */
export const StoryDomainEvents = {
  StoryCreatedEvent,
  StoryTitleUpdatedEvent,
  StoryVisibilityUpdatedEvent,
  StoryBodyUpdatedEvent,
  StoryTagsUpdatedEvent,
  StoryTagAddedEvent,
  StoryTagRemovedEvent,
  StoryDeletedEvent,
  CoverImageUpdatedToStoryEvent,
  CoverImageAddedToStoryEvent
}

/**
 * Generic base for all Story-related scenario builders.
 *
 * This class follows the Given-When-Then pattern for behavior-driven development:
 * - Given: Setup the initial state using fluent methods like withLoggedInUser()
 * - When: Execute the use case under test with whenExecutedWithInput()
 * - Then: Assert the expected outcomes using methods like thenOutputBoundaryCalled()
 *
 * `INPUT`  – type of the use-case inbound DTO.
 * `CALLBACKS` – union of *string literal* names for every callback
 *               the concrete use-case exposes (e.g. "storyUpdated").
 */
export abstract class StoryScenarioBase<INPUT, CALLBACKS extends string> extends ScenarioBase<INPUT, CALLBACKS, typeof StoryDomainEvents> {
  protected readonly storyWriteRepository = Fixture.storyWriteRepositoryMock()
  protected readonly storyReadRepository = Fixture.storyReadRepositoryMock()
  protected readonly storyLookupService = Fixture.storyLookupServiceMock()
  protected readonly mediaGateway = Fixture.mediaGatewayMock()
  protected readonly storyCoverImageCleanupService = Fixture.storyCoverImageCleanupServiceMock()
  protected readonly storyInlineImageCleanupService = Fixture.storyInlineImageCleanupServiceMock()
  protected readonly tagRepository = Fixture.tagRepositoryMock()
  protected readonly resolveStoryTagIdsService = Fixture.resolveStoryTagIdsServiceMock()
  protected readonly storyMapper = new StoryApplicationMapper()
  protected readonly postWriteRepository = Fixture.postWriteRepositoryMock()

  protected constructor(callbackNames: CALLBACKS[]) {
    super(callbackNames, StoryDomainEvents)
    this.storyWriteRepository.insert = vi.fn().mockImplementation((story) => story)
    this.storyWriteRepository.update = vi.fn().mockImplementation((story) => story)
    this.storyWriteRepository.delete = vi.fn().mockImplementation((story) => story)
  }

  // ───────────────────────────────────────────────────────────────────
  // GIVEN helpers (all fluent, return `this`)
  // ───────────────────────────────────────────────────────────────────
  withExistingStory(story = Fixture.storyMock()) {
    this.storyWriteRepository.findByIdForUpdate = vi.fn().mockResolvedValue(story)
    this.storyReadRepository.findById = vi.fn().mockResolvedValue(
      Fixture.storyReadModelDTOMock({
        id: story.id.value,
        visibility: story.visibility.value,
        title: story.title.value,
        body: story.body.value,
        coverImageId: story.coverImageId.value,
        createdById: story.createdById.value,
        tagIds: story.tagIds.map((tagId) => tagId.value),
        createdAt: story.createdAt.value,
        updatedAt: story.updatedAt.value
      })
    )
    this.storyLookupService.findById = vi.fn().mockResolvedValue(Fixture.storyReadModelDTOMock())
    return this
  }

  withoutExistingStory() {
    this.storyWriteRepository.findByIdForUpdate = vi.fn().mockResolvedValue(null)
    this.storyReadRepository.findById = vi.fn().mockResolvedValue(null)
    return this
  }

  withStoryReadModel(overrides: Partial<StoryReadModelDTO> = {}) {
    const readModel = Fixture.storyReadModelDTOMock(overrides)
    this.storyReadRepository.findById = vi.fn().mockResolvedValue(readModel)
    return this
  }

  withStoryVisibility(visibility: VisibilityEnum) {
    return this.withStoryReadModel({ visibility })
  }

  withStoryOwnedByOtherUser() {
    const otherCreatorId = new PostCreatorId(Fixture.sampleNonAuthorUserId)
    const story = Fixture.storyMock({ createdById: otherCreatorId })
    this.storyWriteRepository.findByIdForUpdate = vi.fn().mockResolvedValue(story)
    return this.withStoryReadModel({ createdById: Fixture.sampleNonAuthorUserId })
  }

  withoutExistingStoryInLookupService() {
    this.storyLookupService.findById = vi.fn().mockResolvedValue(null)
    return this
  }

  withExistingImage(imageId: CoverImageId = new CoverImageId(Fixture.sampleImageId)) {
    this.storyWriteRepository.findByIdForUpdate = vi.fn().mockResolvedValue(Fixture.storyMock({ coverImageId: imageId }))
    this.storyReadRepository.findById = vi.fn().mockResolvedValue(Fixture.storyReadModelDTOMock({ coverImageId: imageId.value }))
    this.storyLookupService.findById = vi.fn().mockResolvedValue(Fixture.storyMock({ coverImageId: imageId }))
    this.mediaGateway.getImageById = vi.fn().mockResolvedValue(Fixture.imageAttacmentMock({ id: imageId.value }))
    return this
  }

  withoutExistingImage() {
    const story = Fixture.storyMock().clone()
    story.updateCoverImage(CoverImageId.NOT_SET, story.createdById)
    story.clearEvents()
    this.storyWriteRepository.findByIdForUpdate = vi.fn().mockResolvedValue(story)
    this.storyReadRepository.findById = vi
      .fn()
      .mockResolvedValue(Fixture.storyReadModelDTOMock({ coverImageId: CoverImageId.NOT_SET.value }))
    this.storyLookupService.findById = vi.fn().mockResolvedValue(Fixture.storyReadModelDTOMock())
    this.mediaGateway.getImageById = vi
      .fn()
      .mockResolvedValue(EntityLoadResult.failure(new EntityLoadError({ entityId: 'test-image-id', error: new Error('Image not found') })))
    return this
  }

  withImage(image: ImageAttachmentReadModelDTO | null = Fixture.imageAttacmentMock()) {
    if (image === null) {
      this.withoutExistingImage()
    } else {
      this.mediaGateway.getImageById = vi.fn().mockResolvedValue(EntityLoadResult.success(image))
    }

    return this
  }

  lookupServiceWillReject(method: keyof IStoryLookupService, error: Error = new Error('Lookup service failure')) {
    // @ts-expect-error – the mock infra object definitely has this key
    this.storyLookupService[method] = vi.fn().mockRejectedValue(error)
    return this
  }

  writeRepositoryWillReject(method: keyof IStoryWriteRepository, error: Error = new Error('Repository failure')) {
    // @ts-expect-error – the mock infra object definitely has this key
    this.storyWriteRepository[method] = vi.fn().mockRejectedValue(error)
    return this
  }

  readRepositoryWillReject(method: keyof IStoryReadRepository, error: Error = new Error('Repository failure')) {
    // @ts-expect-error – the mock infra object definitely has this key
    this.storyReadRepository[method] = vi.fn().mockRejectedValue(error)
    return this
  }

  withInlineImageOwnership(imageId: string, storyId: string) {
    return this.withFindImageOwnership({
      imageId,
      role: ImageRoleEnum.Inline,
      ownerEntityId: storyId
    })
  }

  withFindImageOwnership(ownership: { imageId: string; role: string; ownerEntityId: string } | null) {
    this.mediaGateway.findImageOwnership = vi.fn().mockResolvedValue(ownership)
    return this
  }

  mediaGatewayWillReject(method: keyof IMediaGateway, error: Error = new Error('Media gateway failure')) {
    // @ts-expect-error – the mock infra object definitely has this key
    this.mediaGateway[method] = vi.fn().mockRejectedValue(error)
    return this
  }

  resolveStoryTagIdsWillReject(error: Error = new Error('Tag resolution failure')) {
    this.resolveStoryTagIdsService.resolve = vi.fn().mockRejectedValue(error)
    return this
  }

  thenResolveStoryTagIdsCalledTimes(times: number) {
    this.ensureExecutionCompleted()
    this.ensureNoUnexpectedError()
    expect(this.resolveStoryTagIdsService.resolve).toHaveBeenCalledTimes(times)
    return this
  }

  thenUpdatedStoryIsDraft(expectedIsDraft: boolean) {
    this.ensureExecutionCompleted()
    this.ensureNoUnexpectedError()
    expect(this.storyWriteRepository.update).toHaveBeenCalledWith(expect.objectContaining({ isDraft: expectedIsDraft }))
    return this
  }

  thenWriteRepositoryCalledTimes(method: keyof IStoryWriteRepository, times: number) {
    this.ensureExecutionCompleted()
    this.ensureNoUnexpectedError()
    expect(this.storyWriteRepository[method]).toHaveBeenCalledTimes(times)
    return this
  }

  thenReadRepositoryCalledTimes(method: keyof IStoryReadRepository, times: number) {
    this.ensureExecutionCompleted()
    this.ensureNoUnexpectedError()
    expect(this.storyReadRepository[method]).toHaveBeenCalledTimes(times)
    return this
  }

  thenStoryLookupServiceCalledTimes(method: keyof IStoryLookupService, times: number) {
    this.ensureExecutionCompleted()
    this.ensureNoUnexpectedError()
    expect(this.storyLookupService[method]).toHaveBeenCalledTimes(times)
    return this
  }

  thenPromoteImageVersionCalled() {
    this.ensureExecutionCompleted()
    this.ensureNoUnexpectedError()
    expect(this.mediaGateway.promoteImageVersion).toHaveBeenCalledOnce()
    return this
  }

  thenDeleteCoverImageIfUnreferencedCalled(imageId: string, deletedById: string) {
    this.ensureExecutionCompleted()
    this.ensureNoUnexpectedError()
    expect(this.storyCoverImageCleanupService.deleteCoverImageIfUnreferenced).toHaveBeenCalledWith(imageId, deletedById)
    return this
  }

  thenDeleteCoverImageIfUnreferencedNotCalled() {
    this.ensureExecutionCompleted()
    this.ensureNoUnexpectedError()
    expect(this.storyCoverImageCleanupService.deleteCoverImageIfUnreferenced).not.toHaveBeenCalled()
    return this
  }

  thenInlineImagesNotInUseCleanedUp(storyId: string, inlineImageIdsInUse: string[], deletedById: string) {
    this.ensureExecutionCompleted()
    this.ensureNoUnexpectedError()
    expect(this.storyInlineImageCleanupService.deleteInlineImagesNotInUse).toHaveBeenCalledTimes(1)
    expect(this.storyInlineImageCleanupService.deleteInlineImagesNotInUse).toHaveBeenCalledWith(storyId, inlineImageIdsInUse, deletedById)
    return this
  }

  thenInlineImageCleanupNotCalled() {
    this.ensureExecutionCompleted()
    this.ensureNoUnexpectedError()
    expect(this.storyInlineImageCleanupService.deleteInlineImagesNotInUse).not.toHaveBeenCalled()
    return this
  }
}

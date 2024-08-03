import { describe, it, expect, vi, afterEach } from 'vitest'
import { DeepPartial, uuid, VisibilityEnum } from '@hatsuportal/common'
import { storyBodyWithImage, storyBodyWithText } from '../../../../__test__/support/storyBodyTestHelpers'
import { InvalidInputError, NotFoundError } from '@hatsuportal/platform'
import { CreateStoryScenario } from '../../../../__test__/support/story/CreateStoryScenario'
import { CreateStoryInputDTO } from '../../../dtos'
import { ICreateStoryUseCaseOptions } from '../CreateStoryUseCase'
import {
  StoryCreatedEvent,
  StoryDeletedEvent,
  StoryBodyUpdatedEvent,
  StoryTitleUpdatedEvent,
  StoryVisibilityUpdatedEvent
} from '../../../../domain'
import { TagInputDTO } from '../../../dtos/useCase/TagInputDTO'

describe('CreateStoryUseCase', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  const baseInput = (userId: string, customProps: DeepPartial<CreateStoryInputDTO> = {}): ICreateStoryUseCaseOptions => ({
    createdById: userId,
    createStoryInput: {
      title: 'Test Story',
      body: storyBodyWithText('Test Body'),
      visibility: VisibilityEnum.Public,
      isDraft: false,
      ...customProps,
      tags: (customProps.tags?.filter((tag) => tag !== undefined && tag !== null) as TagInputDTO[]) ?? [],
      image: { mimeType: 'image/png', size: 1, base64: `data:image/png;base64,AAA`, ...customProps.image }
    },
    storyCreated: vi.fn()
  })

  it('should create a story successfully and persist expected domain events', async ({ unitFixture }) => {
    const scenario = await CreateStoryScenario.given()
      .withLoggedInUser()
      .withoutExistingStory()
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId))

    scenario
      .thenOutputBoundaryCalled('storyCreated', expect.any(Object))
      .thenPromoteImageVersionCalled()
      .thenDomainEventsPersisted([expect.any(StoryCreatedEvent)])
      .thenDomainEventsNotPersisted([
        expect.any(StoryTitleUpdatedEvent),
        expect.any(StoryVisibilityUpdatedEvent),
        expect.any(StoryBodyUpdatedEvent),
        expect.any(StoryDeletedEvent)
      ])
  })

  it('should not dispatch image related domain events when image is not provided', async ({ unitFixture }) => {
    const scenario = await CreateStoryScenario.given()
      .withLoggedInUser()
      .withoutExistingStory()
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId, { image: null }))

    scenario.thenOutputBoundaryCalled('storyCreated', expect.any(Object)).thenDomainEventsPersisted([expect.any(StoryCreatedEvent)])
  })

  it('should not call output boundary, send domain events and rollback transaction when repository fails', async ({ unitFixture }) => {
    const scenario = await CreateStoryScenario.given()
      .withLoggedInUser()
      .withoutExistingStory()
      .writeRepositoryWillReject('insert', new unitFixture.TestError('Database connection failed'))
      .expectErrorOfType(unitFixture.TestError)
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId))

    scenario.thenOutputBoundaryNotCalled('storyCreated').thenDomainEventsNotPersisted([expect.any(StoryCreatedEvent)])
  })

  it('should not call output boundary, send domain events and rollback transaction when transaction manager fails', async ({
    unitFixture
  }) => {
    const scenario = await CreateStoryScenario.given()
      .withLoggedInUser()
      .withoutExistingStory()
      .transactionWillReject(new unitFixture.TestError('Transaction manager failure'))
      .expectErrorOfType(unitFixture.TestError)
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId, { image: null }))

    scenario.thenOutputBoundaryNotCalled('storyCreated').thenDomainEventsNotPersisted([expect.any(StoryCreatedEvent)])
  })

  it('throws NotFoundError when story is missing from lookup after create', async ({ unitFixture }) => {
    const scenario = await CreateStoryScenario.given()
      .withLoggedInUser()
      .withoutExistingStory()
      .withoutExistingStoryInLookupService()
      .expectErrorOfType(NotFoundError)
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId, { image: null }))

    scenario.thenOutputBoundaryNotCalled('storyCreated').thenWriteRepositoryCalledTimes('insert', 1)
  })

  it('throws InvalidInputError when tag resolution fails', async ({ unitFixture }) => {
    const scenario = await CreateStoryScenario.given()
      .withLoggedInUser()
      .withoutExistingStory()
      .resolveStoryTagIdsWillReject(new InvalidInputError('One or more tag ids do not exist: missing-tag'))
      .expectErrorOfType(InvalidInputError)
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId, { tags: [{ id: 'missing-tag' }], image: null }))

    scenario.thenOutputBoundaryNotCalled('storyCreated').thenWriteRepositoryCalledTimes('insert', 0)
  })

  it('throws when prepareStagedImageFile fails before any database write', async ({ unitFixture }) => {
    const scenario = await CreateStoryScenario.given()
      .withLoggedInUser()
      .withoutExistingStory()
      .mediaGatewayWillReject('prepareStagedImageFile', new unitFixture.TestError('Image prepare failed'))
      .expectErrorOfType(unitFixture.TestError)
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId))

    scenario.thenOutputBoundaryNotCalled('storyCreated').thenWriteRepositoryCalledTimes('insert', 0)
  })

  it('throws when promoteImageVersion fails after story metadata was committed', async ({ unitFixture }) => {
    const scenario = await CreateStoryScenario.given()
      .withLoggedInUser()
      .withoutExistingStory()
      .mediaGatewayWillReject('promoteImageVersion', new unitFixture.TestError('Image promote failed'))
      .expectErrorOfType(unitFixture.TestError)
      .whenExecutedWithInput(baseInput(unitFixture.sampleUserId))

    scenario.thenOutputBoundaryNotCalled('storyCreated').thenWriteRepositoryCalledTimes('insert', 1)
  })

  it('throws InvalidInputError when body references inline images', async ({ unitFixture }) => {
    const scenario = await CreateStoryScenario.given()
      .withLoggedInUser()
      .withoutExistingStory()
      .expectErrorOfType(InvalidInputError)
      .whenExecutedWithInput(
        baseInput(unitFixture.sampleUserId, {
          body: storyBodyWithImage(uuid()),
          image: null
        })
      )

    scenario.thenOutputBoundaryNotCalled('storyCreated').thenWriteRepositoryCalledTimes('insert', 0)
  })
})

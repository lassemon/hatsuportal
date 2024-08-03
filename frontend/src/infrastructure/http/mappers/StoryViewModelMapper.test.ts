import { describe, expect, it } from 'vitest'
import { StoryViewModelMapper } from './StoryViewModelMapper'
import { StoryViewModel } from 'ui/entities/story/model/StoryViewModel'
import { ImageViewModel } from 'ui/entities/image/model/ImageViewModel'
import { ImageViewModelMapper } from './ImageViewModelMapper'

describe('StoryViewModelMapper', () => {
  const storyMapper = new StoryViewModelMapper(new ImageViewModelMapper())

  it('converts story response to StoryViewModel entity', ({ unitFixture }) => {
    expect(storyMapper.toViewModel(unitFixture.storyWithRelationsResponse())).toBeInstanceOf(StoryViewModel)
    expect(storyMapper.toViewModel(unitFixture.storyWithRelationsResponse()).coverImage).toBeInstanceOf(ImageViewModel)
  })

  it('carries the draft state from response and into create and update requests', ({ unitFixture }) => {
    expect(storyMapper.toViewModel({ ...unitFixture.storyWithRelationsResponse(), isDraft: true }).isDraft).toBe(true)
    expect(storyMapper.toViewModel(unitFixture.storyWithRelationsResponse()).isDraft).toBe(false)
    expect(storyMapper.toCreateStoryRequest({ title: 'Draft', body: '', visibility: 'private', image: null, tags: [], isDraft: true }).isDraft).toBe(true)
    expect(storyMapper.toUpdateStoryRequest({ isDraft: false }).isDraft).toBe(false)
  })

  it('treats a stored local draft without isDraft as not a draft', () => {
    const storedBeforeDraftFlagExisted = { ...StoryViewModel.createEmpty().toJSON() } as Partial<ReturnType<StoryViewModel['toJSON']>>
    delete storedBeforeDraftFlagExisted.isDraft
    expect(new StoryViewModel(storedBeforeDraftFlagExisted as ReturnType<StoryViewModel['toJSON']>).isDraft).toBe(false)
  })
})

import React, { useCallback, useEffect, useRef, useState } from 'react'

import type { CreateStoryRequest, FetchOptions, UpdateStoryRequest } from '@hatsuportal/contracts'

const toError = (error: unknown): Error => (error instanceof Error ? error : new Error(String(error)))
import { VisibilityEnum } from '@hatsuportal/common'
import { useEntityServiceContext } from 'infrastructure/hooks/useEntityServiceContext'
import StoryCard from 'ui/entities/story/ui/StoryCard'
import StoryEdit from 'ui/features/edit-story/ui/StoryEdit'
import { StoryViewModel } from 'ui/entities/story/model/StoryViewModel'
import { useAtom, useSetAtom } from 'jotai'
import { authAtom } from 'ui/entities/user/state/authAtom'
import { errorAtom } from 'ui/shared/state/errorAtom'
import { successAtom } from 'ui/shared/state/successAtom'
import { useNavigate } from 'ui/shared/hooks/useNavigate'
import PostLayout from 'ui/blocks/PostLayout'
import { ViewModeEnum } from 'application/enums/ViewModeEnum'
import { useRedirectToFrontPageIfNotLoggedIn } from 'ui/shared/hooks/useRedirect'
import LoadingSkeleton from 'ui/shared/ui/LoadingSkeleton/LoadingSkeleton'
import { createStoryDraftAtom } from 'ui/entities/story/model/createStoryDraftAtom'
import {
  INLINE_UPLOAD_STUB_BODY,
  INLINE_UPLOAD_STUB_TITLE,
  type InlineUploadStubSnapshot
} from 'ui/entities/story/model/storyInlineUploadStub'
import { mapStoryTagsToRequest } from 'ui/features/edit-story/lib/mapStoryTagsToRequest'
import type { NewStorySaveRoute } from 'ui/features/edit-story/lib/newStorySaveRoute'

const CreateStoryPage: React.FC = () => {
  useRedirectToFrontPageIfNotLoggedIn()

  const [savingStory, setSavingStory] = useState(false)
  const navigate = useNavigate()
  const [authState] = useAtom(authAtom)
  const [errorState, setError] = useAtom(errorAtom)
  const setSuccess = useSetAtom(successAtom)

  const entityServiceContext = useEntityServiceContext()
  const controllersRef = useRef<AbortController[]>([])

  useEffect(() => {
    return () => {
      controllersRef.current.forEach((controller) => controller.abort())
    }
  }, [])

  const [createDraft, setCreateDraft] = useAtom(createStoryDraftAtom)
  const imageContentUrl = (imageId: string) => entityServiceContext.imageService.contentUrl(imageId)

  const [backendStory, setBackendStory] = useState<StoryViewModel | null>(null)
  const [backendIdSyncBusy, setBackendIdSyncBusy] = useState(() => (createDraft?.id ?? '') !== '')
  const [stubPostBusy, setStubPostBusy] = useState(false)
  const [blockUntilBackendIdSynced, setBlockUntilBackendIdSynced] = useState(() => (createDraft?.id ?? '') !== '')

  const draftBackendIdRef = useRef('')
  const backendStoryRef = useRef<StoryViewModel | null>(null)
  const backendIdSyncRef = useRef<Promise<string | null> | null>(null)
  const stubPostRef = useRef<Promise<string> | null>(null)

  draftBackendIdRef.current = createDraft?.id ?? ''
  backendStoryRef.current = backendStory

  const emptyStory = createDraft ?? StoryViewModel.createEmpty()

  const persistCreateDraft = (story: StoryViewModel | null) => {
    setCreateDraft(story ?? StoryViewModel.createEmpty())
  }

  const syncDraftBackendId = useCallback(
    async (fetchOptions?: FetchOptions): Promise<string | null> => {
      if (backendIdSyncRef.current !== null) {
        return await backendIdSyncRef.current
      }

      if (draftBackendIdRef.current === '') {
        return null
      }

      const baseline = backendStoryRef.current
      if (baseline !== null && baseline.id !== '') {
        return baseline.id
      }

      // Assign the in-flight promise before any of its cleanup can run: an async IIFE executes
      // synchronously up to its first await, so a `finally` inside it would clear the ref *before*
      // this assignment and leave a settled promise cached forever.
      const syncPromise = (async (): Promise<string | null> => {
        const storyId = draftBackendIdRef.current
        setBackendIdSyncBusy(true)
        try {
          const loaded = await entityServiceContext.storyService.fetchStoryFromBackend(storyId, fetchOptions)
          // The local draft is only kept while its backend story is still an unfinished draft:
          // a missing story (deleted, or another user's: 404/403) or an already saved one makes the local draft stale.
          const backendStoryIsStillDraft = loaded !== null && loaded.isDraft
          if (!backendStoryIsStillDraft) {
            setCreateDraft(null)
            setBackendStory(null)
            draftBackendIdRef.current = ''
            backendStoryRef.current = null
            return null
          }

          setBackendStory(loaded)
          backendStoryRef.current = loaded
          draftBackendIdRef.current = loaded.id
          return loaded.id
        } finally {
          setBackendIdSyncBusy(false)
        }
      })()
      backendIdSyncRef.current = syncPromise

      try {
        return await syncPromise
      } finally {
        if (backendIdSyncRef.current === syncPromise) {
          backendIdSyncRef.current = null
        }
      }
    },
    [entityServiceContext.storyService, setCreateDraft]
  )

  const postUploadStub = useCallback(
    async (snapshot: InlineUploadStubSnapshot): Promise<string> => {
      if (stubPostRef.current !== null) {
        return await stubPostRef.current
      }

      const stubPromise = (async (): Promise<string> => {
        setStubPostBusy(true)
        try {
          const createPayload: CreateStoryRequest = {
            title: snapshot.title.trim() || INLINE_UPLOAD_STUB_TITLE,
            body: INLINE_UPLOAD_STUB_BODY,
            visibility: VisibilityEnum.Private,
            image: null,
            tags: mapStoryTagsToRequest(snapshot.tags) ?? [],
            isDraft: true
          }
          const createdStory = await entityServiceContext.storyService.create(createPayload)
          setBackendStory(createdStory)
          backendStoryRef.current = createdStory
          setCreateDraft((draft) => (draft ?? StoryViewModel.createEmpty()).clone({ id: createdStory.id }))
          draftBackendIdRef.current = createdStory.id
          return createdStory.id
        } finally {
          setStubPostBusy(false)
        }
      })()
      stubPostRef.current = stubPromise

      try {
        return await stubPromise
      } finally {
        if (stubPostRef.current === stubPromise) {
          stubPostRef.current = null
        }
      }
    },
    [entityServiceContext.storyService, setCreateDraft]
  )

  const resolveUploadBackendId = useCallback(
    async (snapshot: InlineUploadStubSnapshot): Promise<string> => {
      let loadedBackendId: string | null
      try {
        loadedBackendId = await syncDraftBackendId()
      } catch (error) {
        setError(toError(error))
        throw error
      }

      if (loadedBackendId !== null) {
        return loadedBackendId
      }

      if (draftBackendIdRef.current === '') {
        try {
          return await postUploadStub(snapshot)
        } catch (error) {
          setError(toError(error))
          throw error
        }
      }

      throw new Error('syncDraftBackendId returned null but draftBackendIdRef is still set')
    },
    [syncDraftBackendId, postUploadStub, setError]
  )

  const resolveNewStorySaveRoute = useCallback(async (): Promise<NewStorySaveRoute> => {
    const loadedBackendId = await syncDraftBackendId()
    if (loadedBackendId !== null) {
      return { kind: 'updateExistingStory', storyId: loadedBackendId }
    }
    if (draftBackendIdRef.current === '') {
      return { kind: 'createFullStory' }
    }
    throw new Error('syncDraftBackendId returned null but draftBackendIdRef is still set')
  }, [syncDraftBackendId])

  useEffect(() => {
    if (!authState.loggedIn) {
      return
    }
    const id = draftBackendIdRef.current
    if (id === '') {
      return
    }

    const controller = new AbortController()
    controllersRef.current.push(controller)
    const shouldClearBlock = blockUntilBackendIdSynced

    void syncDraftBackendId({ signal: controller.signal })
      .catch((error) => {
        setError(toError(error))
      })
      .finally(() => {
        if (shouldClearBlock) {
          setBlockUntilBackendIdSynced(false)
        }
      })

    return () => {
      controller.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount sync once per login; not when draft id changes
  }, [authState.loggedIn, syncDraftBackendId, setError])

  const onCreate = (_story: CreateStoryRequest) => {
    if (_story) {
      if (errorState) {
        setError(null)
      }
      if (authState.loggedIn && authState.user) {
        const controller = new AbortController()
        controllersRef.current.push(controller)
        setSavingStory(true)
        entityServiceContext.storyService
          .create(_story, { signal: controller.signal })
          .then((savedStory) => {
            setCreateDraft(null)
            setSuccess({ message: 'Story created succesfully!' })
            if (savedStory.id) {
              navigate([
                { href: '/stories', label: 'Stories' },
                { href: `/story/${savedStory.id}`, label: `"${savedStory.title}"` }
              ])
            } else {
              setSavingStory(false)
            }
          })
          .catch((error) => {
            setError(error)
            setSavingStory(false)
          })
      }
    }
  }

  const onUpdate = (storyId: string, updatePayload: UpdateStoryRequest, callback?: () => void) => {
    if (!updatePayload) {
      return
    }
    if (errorState) {
      setError(null)
    }
    if (authState.loggedIn && authState.user) {
      const controller = new AbortController()
      controllersRef.current.push(controller)
      setSavingStory(true)
      entityServiceContext.storyService
        .update(storyId, updatePayload, { signal: controller.signal })
        .then(() => {
          setCreateDraft(null)
          setSuccess({ message: 'Story saved successfully!' })
          navigate([
            { href: '/stories', label: 'Stories' },
            { href: `/story/${storyId}`, label: 'Story' }
          ])
        })
        .catch((error) => {
          setError(error)
          setSavingStory(false)
        })
        .finally(() => {
          callback?.()
        })
    }
  }

  const saveDisabled = backendIdSyncBusy || stubPostBusy

  const editComponent =
    authState.loggedIn &&
    (blockUntilBackendIdSynced ? (
      <LoadingSkeleton skeletonProps={{ height: '20em' }} />
    ) : (
      <StoryEdit
        story={emptyStory}
        backendStory={backendStory}
        loadingStory={false}
        setStory={persistCreateDraft}
        onCreate={onCreate}
        onUpdate={onUpdate}
        isNewStoryPageFlow
        onResolveUploadBackendId={resolveUploadBackendId}
        onResolveNewStorySaveRoute={resolveNewStorySaveRoute}
        onNewStorySaveError={(error) => setError(toError(error))}
        saveDisabled={saveDisabled}
        savingStory={savingStory}
      />
    ))

  return (
    <PostLayout
      viewMode={ViewModeEnum.Edit}
      layoutComponent={
        savingStory ? (
          <LoadingSkeleton skeletonProps={{ height: '20em' }} />
        ) : (
          <StoryCard story={emptyStory} loadingStory={false} imageContentUrl={imageContentUrl} />
        )
      }
      editComponent={editComponent}
    />
  )
}

export default CreateStoryPage

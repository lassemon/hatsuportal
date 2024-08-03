import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { createReactEditorJS } from 'react-editor-js'
import type { EditorCore } from '@react-editor-js/core'
import { storyEditorTools, type UploadInlineImage } from './storyEditorTools'
import { EditorJsStyleWrapper } from './EditorJsStyleWrapper'
import { useUtilityServiceContext } from 'infrastructure/hooks/useUtilityServiceContext'

export type StoryEditorProps = {
  initialBody: string
  uploadInlineImage: UploadInlineImage | null
  inlineImageContentUrl: (imageId: string) => string
  onEditorDirty?: () => void
  onBodyEdited?: (serializedBody: string) => void
}

export type StoryEditorHandle = { flushAndSerializeBody(): Promise<string> }

const ReactEditorJS = createReactEditorJS()

const finishEditingFieldInside = (editorArea: HTMLElement | null) => {
  const focusedElement = document.activeElement
  if (focusedElement instanceof HTMLElement && editorArea?.contains(focusedElement)) {
    focusedElement.blur()
  }
}

// Editor.js treats dropping a dragged inline image as a paste: the image tool re-creates the image as a new block
// and leaves the original in place. Blocking drags that start on an image prevents the duplicate.
const preventDuplicatingInlineImageOnDrag = (dragEvent: React.DragEvent<HTMLDivElement>) => {
  if (dragEvent.target instanceof HTMLImageElement) {
    dragEvent.preventDefault()
  }
}

export const StoryEditor = forwardRef<StoryEditorHandle, StoryEditorProps>(
  ({ initialBody, uploadInlineImage, inlineImageContentUrl, onEditorDirty, onBodyEdited }, ref) => {
    const editorArea = useRef<HTMLDivElement>(null)
    const editorCore = useRef<EditorCore | null>(null)
    const utilityServiceContext = useUtilityServiceContext()
    const [tools] = useState(() => {
      return storyEditorTools(uploadInlineImage)
    })
    const [initialDocument] = useState(() => {
      return utilityServiceContext.storyEditorMapper.editorOutputFromSerializedBody(initialBody, inlineImageContentUrl)
    })
    const serializedBodyFromEditor = async () => {
      return utilityServiceContext.storyEditorMapper.serializeEditorOutput(await editorCore.current!.save())
    }

    useImperativeHandle(ref, () => ({
      async flushAndSerializeBody() {
        finishEditingFieldInside(editorArea.current)
        return await serializedBodyFromEditor()
      }
    }))

    return (
      <EditorJsStyleWrapper ref={editorArea} onDragStart={preventDuplicatingInlineImageOnDrag}>
        <ReactEditorJS
          defaultValue={initialDocument}
          tools={tools}
          onInitialize={(core) => {
            editorCore.current = core
          }}
          onChange={async () => {
            onEditorDirty?.()
            if (onBodyEdited) {
              onBodyEdited(await serializedBodyFromEditor())
            }
          }}
        />
      </EditorJsStyleWrapper>
    )
  }
)

StoryEditor.displayName = 'StoryEditor'

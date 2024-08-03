import React from 'react'
import { Box, Divider } from '@mui/material'
import { StoryBodyBlockTypeEnum } from '@hatsuportal/common'
import type { StoryBodyBlock, StoryBodyRootBlock } from '@hatsuportal/contracts'
import { StoryInlineText } from './StoryInlineText'
import { IStoryEditorMapper } from '../../model/StoryEditorMapper'

const typographyVariantForHeaderLevel = (level: number) => {
  return (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const)[level - 1] ?? 'h6'
}

const renderStoryBodyBlock = (block: StoryBodyBlock, imageContentUrl: (imageId: string) => string): React.ReactNode => {
  switch (block.type) {
    case StoryBodyBlockTypeEnum.Paragraph: {
      return <StoryInlineText html={block.data.text} variant="body1" />
    }
    case StoryBodyBlockTypeEnum.Header: {
      return <StoryInlineText html={block.data.text} variant={typographyVariantForHeaderLevel(block.data.level)} />
    }
    case StoryBodyBlockTypeEnum.Image: {
      return (
        <Box
          component="img"
          src={imageContentUrl(block.data.file.imageId)}
          alt={block.data.caption ?? ''}
          sx={{ maxWidth: '100%', height: 'stretch' }}
          style={{ objectFit: 'contain', alignSelf: 'center' }}
        />
      )
    }
    case StoryBodyBlockTypeEnum.Delimiter: {
      return <Divider sx={{ my: 2 }} />
    }
    default: {
      return null
    }
  }
}

const renderStoryRootBlock = (block: StoryBodyRootBlock, imageContentUrl: (imageId: string) => string): React.ReactNode => {
  if (block.type === StoryBodyBlockTypeEnum.Columns) {
    return (
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        {block.data.columns.map((column, columnIndex) => {
          return (
            <Box key={columnIndex} sx={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
              {column.blocks.map((cellBlock, blockIndex) => {
                return (
                  <Box key={blockIndex} sx={{ mb: 1, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    {renderStoryBodyBlock(cellBlock, imageContentUrl)}
                  </Box>
                )
              })}
            </Box>
          )
        })}
      </Box>
    )
  }
  return renderStoryBodyBlock(block, imageContentUrl)
}

export const StoryBodyRenderer: React.FC<{
  storyEditorMapper: IStoryEditorMapper
  body: string
  imageContentUrl: (imageId: string) => string
}> = ({ storyEditorMapper, body, imageContentUrl }) => {
  const blocks = storyEditorMapper.parseSerializedBody(body)?.blocks ?? []
  return (
    <>
      {blocks.map((block, index) => {
        return (
          <Box key={index} sx={{ mb: 1 }}>
            {renderStoryRootBlock(block, imageContentUrl)}
          </Box>
        )
      })}
    </>
  )
}

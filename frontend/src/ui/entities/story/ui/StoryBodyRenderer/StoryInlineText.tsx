import React from 'react'
import DOMPurify from 'dompurify'
import { Typography, TypographyProps } from '@mui/material'

const allowedInlineFormatting = {
  ALLOWED_TAGS: ['b', 'strong', 'i', 'em', 'u', 'a', 'br', 'mark', 'code'],
  ALLOWED_ATTR: ['href', 'target', 'rel'],
  ALLOWED_URI_REGEXP: /^(https?:|mailto:)/i,
}

export const StoryInlineText: React.FC<{
  html: string
  variant: TypographyProps['variant']
}> = ({ html, variant }) => {
  return (
    <Typography
      variant={variant}
      component="div"
      dangerouslySetInnerHTML={{
        __html: DOMPurify.sanitize(html, allowedInlineFormatting),
      }}
    />
  )
}

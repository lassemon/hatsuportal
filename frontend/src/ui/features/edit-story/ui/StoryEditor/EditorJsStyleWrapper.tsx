import { forwardRef } from 'react'
import { Box, BoxProps, Theme } from '@mui/material'

type StoryEditorTypographyVariant = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body1' | 'body2'

/** MUI typography variant as plain CSS for Editor.js DOM (h1, .ce-paragraph, etc.). */
export function cssFromTypographyVariant(theme: Theme, variant: StoryEditorTypographyVariant) {
  const t = theme.typography[variant]
  return {
    fontFamily: t.fontFamily,
    fontSize: t.fontSize,
    fontWeight: t.fontWeight,
    lineHeight: t.lineHeight,
    letterSpacing: t.letterSpacing,
    ...(t.textTransform !== undefined ? { textTransform: t.textTransform } : {}),
    color: theme.palette.text.primary,
    margin: 0 // match Typography default block spacing; tweak with theme.spacing if you want gutters
  }
}

export const EditorJsStyleWrapper = forwardRef<HTMLDivElement, BoxProps>((props, ref) => {
  const { children, ...rest } = props
  return (
    <Box
      {...rest}
      ref={ref}
      sx={(theme) => {
        const headerVariant = (level: 1 | 2 | 3 | 4 | 5 | 6) =>
          cssFromTypographyVariant(theme, `h${level}` as unknown as StoryEditorTypographyVariant)
        return {
          padding: '0 0 0 2em',
          '& h1.ce-header': headerVariant(1),
          '& h2.ce-header': headerVariant(2),
          '& h3.ce-header': headerVariant(3),
          '& h4.ce-header': headerVariant(4),
          '& h5.ce-header': headerVariant(5),
          '& h6.ce-header': headerVariant(6),
          '& .ce-paragraph': cssFromTypographyVariant(theme, 'body1'),
          // optional: redactor default text
          '& .codex-editor__redactor': cssFromTypographyVariant(theme, 'body1'),
          '& .ce-toolbar__actions': {
            right: 'calc(100% + 5px)'
          },
          '.codex-editor--narrow .ce-toolbar__actions': {
            right: '-5px'
          },
          '.ce-editorjsColumns_wrapper': {
            display: 'flex',
            gap: '1em'
          },
          '.ce-editorjsColumns_col': {
            flex: '1 1 0',
            minWidth: '0',
            border: `1px solid ${theme.palette.divider}`,
            display: 'flex',
            flexDirection: 'column',
            '.codex-editor': {
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              '& .codex-editor__redactor': {
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                '& .ce-block': {
                  flexGrow: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  '& .ce-block__content': {
                    flexGrow: 1
                  }
                }
              }
            }
          },
          '& .ce-block__content, & .ce-toolbar__content': {
            maxWidth: 'none',
            margin: 0
          },
          '& .image-tool__image': {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }
        }
      }}
    >
      {children}
    </Box>
  )
})

EditorJsStyleWrapper.displayName = 'EditorJsStyleWrapper'

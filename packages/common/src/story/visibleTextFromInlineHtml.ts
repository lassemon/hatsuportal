/** Visible plain text from Editor.js inline HTML (tags stripped, nbsp normalized, trimmed). */
export function visibleTextFromInlineHtml(html: string): string {
  const withoutTags = html.replace(/<[^>]*>/g, '')
  const withNormalSpaces = withoutTags.replace(/&nbsp;|\u00a0/g, ' ')
  return withNormalSpaces.trim()
}
